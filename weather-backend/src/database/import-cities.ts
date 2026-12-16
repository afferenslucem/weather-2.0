import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import dataSource from './data-source.js';

const cityListPath = resolve(import.meta.dirname, '../../../city.list.json');
const batchSize = 5000;

const citySchema = z.object({
  name: z
    .string()
    .refine((name) => name.trim().length > 0)
    .refine((name) => name.trim() !== '-')
    .refine((name) => Array.from(name).length <= 256)
    .refine((name) => !name.includes('\0')),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .length(2),
  coord: z.object({ lon: z.number(), lat: z.number() }),
});

interface CityImportRow {
  name: string;
  country: string;
  lon: number;
  lat: number;
}

const registerImportSql = `
  INSERT INTO "city_import" ("digest")
  VALUES ($1)
  ON CONFLICT DO NOTHING
  RETURNING "digest"
`;

const insertCitiesSql = `
  WITH city_rows AS MATERIALIZED (
    SELECT name, country, lon, lat
    FROM jsonb_to_recordset($1::jsonb) AS source(
      name text,
      country text,
      lon double precision,
      lat double precision
    )
  ), saved_coordinates AS (
    INSERT INTO "coordinate" ("lat", "lon")
    SELECT DISTINCT lat, lon
    FROM city_rows
    ORDER BY lat, lon
    ON CONFLICT ("lat", "lon") DO UPDATE SET "lon" = EXCLUDED."lon"
    RETURNING "id", "lat", "lon"
  )
  INSERT INTO "city" ("name", "country", "coordinateId")
  SELECT city_rows.name, city_rows.country, saved_coordinates.id
  FROM city_rows
  JOIN saved_coordinates USING (lat, lon)
  ON CONFLICT ("name", "country") DO NOTHING
  RETURNING "id"
`;

function parseCities(file: Buffer): {
  cities: CityImportRow[];
  skippedCount: number;
} {
  const entries = z.array(z.unknown()).parse(JSON.parse(file.toString('utf8')));
  const cities: CityImportRow[] = [];

  for (const entry of entries) {
    const result = citySchema.safeParse(entry);

    if (!result.success) continue;

    const { name, country, coord } = result.data;
    cities.push({ name, country, lon: coord.lon, lat: coord.lat });
  }

  return { cities, skippedCount: entries.length - cities.length };
}

async function importCities(
  cities: CityImportRow[],
  digest: string,
): Promise<number | null> {
  await dataSource.initialize();

  try {
    return await dataSource.transaction(async (manager) => {
      const registeredImports: unknown[] = await manager.query(
        registerImportSql,
        [digest],
      );

      if (registeredImports.length === 0) return null;

      let importedCount = 0;

      for (let offset = 0; offset < cities.length; offset += batchSize) {
        const batch = cities.slice(offset, offset + batchSize);

        const inserted: unknown[] = await manager.query(insertCitiesSql, [
          JSON.stringify(batch),
        ]);

        importedCount += inserted.length;
      }

      return importedCount;
    });
  } finally {
    await dataSource.destroy();
  }
}

const file = await readFile(cityListPath);
const digest = createHash('sha256').update(file).digest('hex');
const { cities, skippedCount } = parseCities(file);
const importedCount = await importCities(cities, digest);

if (importedCount !== null) {
  console.log(
    `Imported ${importedCount} cities. Skipped ${skippedCount} invalid entries and ${cities.length - importedCount} duplicate cities.`,
  );
} else {
  console.log('This city.list.json has already been imported.');
}

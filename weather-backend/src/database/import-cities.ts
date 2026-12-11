import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import dataSource from './data-source.js';

const citySchema = z.object({
  name: z
    .string()
    .refine(
      (name) =>
        name.trim().length > 0 &&
      Array.from(name).length <= 256 &&
        !name.includes('\0'),
    ),
  country: z
    .string()
    .length(2)
    .regex(/^[A-Z]{2}$/),
  coord: z.object({ lon: z.number(), lat: z.number() }),
});

const file = await readFile(
  resolve(import.meta.dirname, '../../../city.list.json'),
);
const digest = createHash('sha256').update(file).digest('hex');
const entries = z.array(z.unknown()).parse(JSON.parse(file.toString('utf8')));
const cities = entries.flatMap((entry) => {
  const parsed = citySchema.safeParse(entry);
  if (!parsed.success) return [];

  const { name, country, coord } = parsed.data;
  return [{ name, country, ...coord }];
});

await dataSource.initialize();
try {
  const imported = await dataSource.transaction(async (manager) => {
    const claimed: unknown[] = await manager.query(
      'INSERT INTO "city_import" ("digest") VALUES ($1) ON CONFLICT DO NOTHING RETURNING "digest"',
      [digest],
    );
    if (claimed.length === 0) return false;

    const batchSize = 5000;
    for (let offset = 0; offset < cities.length; offset += batchSize) {
      await manager.query(
        `WITH input AS MATERIALIZED (
           SELECT name, country, lon, lat,
                  nextval(pg_get_serial_sequence('"coordinate"', 'id')) AS coordinate_id
           FROM jsonb_to_recordset($1::jsonb)
             AS entries(name text, country text, lon double precision, lat double precision)
         ), inserted_coordinates AS (
           INSERT INTO "coordinate" ("id", "lon", "lat")
           SELECT coordinate_id, lon, lat FROM input
           RETURNING "id"
         )
         INSERT INTO "city" ("name", "country", "coordinateId")
         SELECT input.name, input.country, coordinates.id
         FROM input JOIN inserted_coordinates AS coordinates ON coordinates.id = input.coordinate_id`,
        [JSON.stringify(cities.slice(offset, offset + batchSize))],
      );
    }
    return true;
  });

  console.log(
    imported
      ? `Imported ${cities.length} cities. Skipped ${entries.length - cities.length} invalid entries.`
      : 'This city.list.json has already been imported.',
  );
} finally {
  await dataSource.destroy();
}

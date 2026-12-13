import 'reflect-metadata';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { DataSource } from 'typeorm';
import { databaseEnvironmentSchema } from '../config/environment.js';
import { City } from '../domain/city.entity.js';
import { Coordinate } from '../domain/coordinate.entity.js';
import { Suggestion } from '../domain/suggestion.entity.js';

const envPath = resolve(import.meta.dirname, '../../../.env');
const config = databaseEnvironmentSchema.parse({
  ...(existsSync(envPath) ? parseEnv(readFileSync(envPath, 'utf8')) : {}),
  ...process.env,
});

export default new DataSource({
  type: 'postgres',
  host: config.WEATHER_DB_HOST,
  port: config.WEATHER_DB_PORT,
  username: config.WEATHER_DB_USER,
  password: config.WEATHER_DB_PASSWORD,
  database: config.WEATHER_DB_NAME,
  entities: [City, Coordinate, Suggestion],
  migrations: [resolve(import.meta.dirname, 'migrations/*.js')],
  synchronize: false,
});

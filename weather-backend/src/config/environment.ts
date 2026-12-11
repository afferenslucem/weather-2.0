import { z } from 'zod';

export const databaseEnvironmentSchema = z.object({
  WEATHER_DB_HOST: z.string().trim().min(1).default('127.0.0.1'),
  WEATHER_DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  WEATHER_DB_USER: z.string().trim().min(1).default('weather-owner'),
  WEATHER_DB_PASSWORD: z.string().optional(),
});

const environmentSchema = databaseEnvironmentSchema.extend({
  PASSWORD_PEPPER: z.string().optional(),
  OPEN_WEATHER_MAP_API_KEY: z.string(),
});

export function validateEnvironment(environment: Record<string, unknown>) {
  return environmentSchema.parse(environment);
}

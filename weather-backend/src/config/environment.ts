import { z } from 'zod';

export const databaseEnvironmentSchema = z.object({
  WEATHER_DB_HOST: z.string().trim().min(1).default('127.0.0.1'),
  WEATHER_DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  WEATHER_DB_NAME: z.string().min(1).default('weather'),
  WEATHER_DB_USER: z.string().trim().min(1).default('weather-owner'),
  WEATHER_DB_PASSWORD: z
    .base64()
    .transform((password) => Buffer.from(password, 'base64').toString('utf8'))
    .optional(),
});

const environmentSchema = databaseEnvironmentSchema.extend({
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  REDIS_HOST: z.string().trim().min(1).default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
  REDIS_PASSWORD: z.string().optional().transform((password) => password || undefined),
  APPLICATION_SALT: z.string().optional(),
  AUTH_USERNAME: z.string().regex(/^[^:]*$/).optional(),
  AUTH_PASSWORD: z.string().optional(),
  OPEN_WEATHER_MAP_API_KEY: z.string().trim(),
});

export function validateEnvironment(
  environment: Record<string, unknown>,
): z.infer<typeof environmentSchema> {
  return environmentSchema.parse(environment);
}

export type Config = ReturnType<typeof validateEnvironment>

import { z } from 'zod';
import type { City } from '../../domain/city.entity.js';
import type { Coordinate } from '../../domain/coordinate.entity.js';

const countryCode = z.string().regex(/^[A-Z]{2}$/);

const name = z
  .string()
  .trim()
  .min(1)
  .refine((value) => Array.from(value).length <= 256 && !value.includes('\0'));

const cityId = z.int32().positive();

export const cityIdParamSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(cityId);

function emptyAsUndefined(value: unknown): unknown {
  return typeof value === 'string' && !value.trim() ? undefined : value;
}

export const citySearchSchema = z
  .object({
    name: z.preprocess(emptyAsUndefined, name.optional()),
    countryCode: z.preprocess(emptyAsUndefined, countryCode.optional()),
    page: z.preprocess(emptyAsUndefined, z.int().positive().optional()),
    pageSize: z.preprocess(emptyAsUndefined, z.int().positive().optional()),
  })
  .default({});

export const withRelationsSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')
  .default(false);

export type CoordinateDTO = Pick<Coordinate, 'latitude' | 'longitude'>;

export type CityDTO = Pick<City, 'id' | 'name' | 'countryCode'> & {
  coordinates?: CoordinateDTO;
};

export type CitySearchDTO = z.infer<typeof citySearchSchema>;

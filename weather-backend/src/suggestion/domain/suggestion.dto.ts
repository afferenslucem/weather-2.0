import { z } from 'zod';
import type { City } from '../../domain/city.entity.js';

const positiveInt = z.int32().positive();
export const suggestionIdParamSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(positiveInt);

export const suggestionCreateSchema = z.object({
  cityId: positiveInt,
  order: z.number().positive(),
});

export type SuggestionCreateDTO = z.infer<typeof suggestionCreateSchema>;
export type SuggestionDTO = SuggestionCreateDTO & { id: number };
export type SuggestionWithCityDTO = SuggestionDTO & { city: City };

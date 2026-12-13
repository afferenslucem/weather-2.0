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

export const suggestionSwapSchema = z
  .object({
    fromIndex: z.int32().nonnegative(),
    toIndex: z.int32().nonnegative(),
    expectedIds: z.tuple([positiveInt, positiveInt]).optional(),
  })
  .refine(({ fromIndex, toIndex }) => fromIndex !== toIndex, {
    path: ['toIndex'],
    message: 'Swap indices must be different',
  });

export type SuggestionCreateDTO = z.infer<typeof suggestionCreateSchema>;
export type SuggestionSwapDTO = z.infer<typeof suggestionSwapSchema>;
export type SuggestionSwapResult = 'swapped' | 'outOfRange' | 'listChanged';
export type SuggestionDTO = SuggestionCreateDTO & { id: number };
export type SuggestionWithCityDTO = SuggestionDTO & { city: City };

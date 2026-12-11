import { z } from 'zod';

export const coordinateSchema = z.object({
  id: z.int32().positive().optional(),
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
});

export type CoordinateDTO = z.infer<typeof coordinateSchema>;

const queryNumber = z.string().trim().min(1).transform(Number);

export const coordinateQuerySchema = z
  .object({ longitude: queryNumber, latitude: queryNumber })
  .pipe(coordinateSchema);

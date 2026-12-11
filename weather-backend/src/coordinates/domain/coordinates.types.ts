import type { CoordinateDTO } from './coordinate.dto.js';

export type SavedCoordinate = CoordinateDTO & { id: number };

export interface CoordinateCheckResult {
  exists: boolean;
  canCreate: boolean;
}

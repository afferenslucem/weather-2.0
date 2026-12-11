import { Inject, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type {
  CoordinateCheckResult,
  CoordinateDTO,
  SavedCoordinate,
} from '../domain/index.ts';
import { CoordinatesRepository } from './coordinates.repository.js';

@Injectable()
export class CoordinatesService {
  constructor(
    @Inject(CoordinatesRepository)
    private readonly repository: CoordinatesRepository,
  ) {}

  public async check(
    coordinates: CoordinateDTO,
  ): Promise<CoordinateCheckResult> {
    const exists = await this.repository.exists(coordinates);

    return { exists, canCreate: !exists };
  }

  public create(
    coordinates: CoordinateDTO,
    manager: EntityManager,
  ): Promise<SavedCoordinate> {
    return this.repository.create(coordinates, manager);
  }

  public delete(id: number, manager: EntityManager): Promise<void> {
    return this.repository.delete(id, manager);
  }
}

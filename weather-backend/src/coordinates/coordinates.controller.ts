import { Controller, Get, Inject, Query } from '@nestjs/common';
import {
  coordinateQuerySchema,
  type CoordinateCheckResult,
  type CoordinateDTO,
} from './domain/index.ts';
import { CoordinatesService } from './services/index.ts';

@Controller('coordinates')
export class CoordinatesController {
  constructor(
    @Inject(CoordinatesService)
    private readonly coordinates: CoordinatesService,
  ) {}

  @Get('check')
  public check(
    @Query({ schema: coordinateQuerySchema }) coordinates: CoordinateDTO,
  ): Promise<CoordinateCheckResult> {
    return this.coordinates.check(coordinates);
  }
}

import {
  Body,
  Controller,
  Inject,
  Query,
  QueryMethod,
} from '@nestjs/common';
import {
  citySearchSchema,
  withRelationsSchema,
  type CityDTO,
  type CitySearchDTO,
} from './domain/index.ts';
import { CityService } from './services/index.ts';

@Controller('cities')
export class CityController {
  constructor(@Inject(CityService) private readonly cities: CityService) {}

  @QueryMethod('search')
  public search(
    @Body({ schema: citySearchSchema }) filters: CitySearchDTO,
    @Query('withRelations', { schema: withRelationsSchema })
    withRelations: boolean,
  ): Promise<CityDTO[]> {
    return this.cities.search(filters, withRelations);
  }
}

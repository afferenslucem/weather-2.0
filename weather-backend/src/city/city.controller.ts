import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Inject,
  Param,
  Post,
  Query,
  QueryMethod,
} from '@nestjs/common';
import {
  cityIdParamSchema,
  cityCreateSchema,
  citySearchSchema,
  withRelationsSchema,
  type CityDTO,
  type CityCreateDTO,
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

  @Post('create')
  public create(
    @Body({ schema: cityCreateSchema }) city: CityCreateDTO,
  ): Promise<CityDTO> {
    return this.cities.create(city);
  }

  @Delete(':id')
  @HttpCode(204)
  public delete(
    @Param('id', { schema: cityIdParamSchema }) id: number,
  ): Promise<void> {
    return this.cities.delete(id);
  }
}

import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CoordinateDTO } from '../../coordinates/index.ts';
import type { CityDTO, CitySearchDTO, CityCreateDTO } from '../domain/index.ts';
import { CityRepository } from './city.repository.js';

@Injectable()
export class CityService {
  constructor(
    @Inject(CityRepository) private readonly repository: CityRepository,
  ) {}

  public async getWithCoordinates(
    id: number,
  ): Promise<CityDTO & { coordinates: CoordinateDTO }> {
    const city = await this.repository.findById(id, true);

    if (!city?.coordinates) {
      throw new NotFoundException(`City ${id} not found`);
    }

    return { ...city, coordinates: city.coordinates };
  }

  public search(
    filters: CitySearchDTO,
    withRelations = false,
  ): Promise<CityDTO[]> {
    return this.repository.search(filters, withRelations);
  }

  public create(city: CityCreateDTO): Promise<CityDTO> {
    return this.repository.create(city);
  }

  public async delete(id: number): Promise<void> {
    if (!(await this.repository.delete(id))) {
      throw new NotFoundException(`City ${id} not found`);
    }
  }
}

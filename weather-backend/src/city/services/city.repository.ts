import { Inject, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, ILike } from 'typeorm';
import { CoordinatesService } from '../../coordinates/index.ts';
import { City } from '../../domain/city.entity.js';
import type { CityDTO, CitySearchDTO, CityCreateDTO } from '../domain/index.ts';

@Injectable()
export class CityRepository {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @Inject(CoordinatesService)
    private readonly coordinates: CoordinatesService,
  ) {}

  public findById(id: number, relations = false): Promise<CityDTO | null> {
    return this.dataSource.manager.findOne(City, {
      where: { id },
      relations: { coordinates: relations },
    });
  }

  public search(
    filters: CitySearchDTO,
    withRelations = false,
  ): Promise<CityDTO[]> {
    const pattern = filters.name?.replace(/[\\%_]/g, '\\$&');
    const page = filters.page ?? 1;
    const take = Math.min(filters.pageSize ?? 100, 100);

    return this.dataSource.manager.find(City, {
      select: { id: true, name: true, countryCode: true },
      where: {
        ...(filters.countryCode !== undefined && {
          countryCode: filters.countryCode,
        }),
        ...(pattern !== undefined && { name: ILike(`%${pattern}%`) }),
      },
      relations: { coordinates: withRelations },
      order: { name: 'ASC', id: 'ASC' },
      skip: (page - 1) * take,
      take,
    });
  }

  public create({
    name,
    countryCode,
    coordinates,
  }: CityCreateDTO): Promise<CityDTO> {
    return this.dataSource.transaction(async (manager) => {
      const coordinate = await this.coordinates.create(coordinates, manager);
      const { id } = await manager.save(City, {
        name,
        countryCode,
        coordinateId: coordinate.id,
      });

      return { id, name, countryCode, coordinates: coordinate };
    });
  }

  public delete(id: number): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const city = await manager.findOne(City, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!city) return false;

      await manager.delete(City, id);

      await this.coordinates.delete(city.coordinateId, manager);

      return true;
    });
  }
}

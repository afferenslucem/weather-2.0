import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, ILike } from 'typeorm';
import { City } from '../../domain/city.entity.js';
import type { CityDTO, CitySearchDTO } from '../domain/index.ts';

@Injectable()
export class CityRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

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
}

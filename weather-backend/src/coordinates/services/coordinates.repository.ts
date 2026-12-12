import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { City } from '../../domain/city.entity.js';
import { Coordinate } from '../../domain/coordinate.entity.js';
import type { CoordinateDTO, SavedCoordinate } from '../domain/index.ts';

@Injectable()
export class CoordinatesRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  public exists({ latitude, longitude }: CoordinateDTO): Promise<boolean> {
    return this.dataSource.manager.existsBy(Coordinate, {
      latitude,
      longitude,
    });
  }

  public async create(
    { latitude, longitude }: CoordinateDTO,
    manager = this.dataSource.manager,
  ): Promise<SavedCoordinate> {
    const [coordinate] = await manager.query<{ id: number }[]>(
      `INSERT INTO "coordinate" ("lat", "lon") VALUES ($1, $2)
       ON CONFLICT ("lat", "lon") DO UPDATE SET "lon" = EXCLUDED."lon"
       RETURNING "id"`,
      [latitude, longitude],
    );

    return { id: coordinate.id, latitude, longitude };
  }

  public async delete(
    id: number,
    manager = this.dataSource.manager,
  ): Promise<void> {
    await manager.transaction(async (transaction) => {
      // Serialize orphan cleanup with other deletes and coordinate upserts.
      const coordinate = await transaction.findOne(Coordinate, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        coordinate &&
        !(await transaction.existsBy(City, { coordinateId: id }))
      ) {
        await transaction.delete(Coordinate, id);
      }
    });
  }
}

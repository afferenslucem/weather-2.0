import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Suggestion } from '../../domain/suggestion.entity.js';
import type {
  SuggestionCreateDTO,
  SuggestionDTO,
  SuggestionWithCityDTO,
} from '../domain/index.ts';

@Injectable()
export class SuggestionRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  public list(): Promise<SuggestionWithCityDTO[]> {
    return this.dataSource.manager.find(Suggestion, {
      relations: { city: true },
      order: { order: 'ASC' },
    }) as Promise<SuggestionWithCityDTO[]>;
  }

  public create({
    cityId,
    order,
  }: SuggestionCreateDTO): Promise<SuggestionDTO> {
    return this.dataSource.manager.save(Suggestion, { cityId, order });
  }

  public async delete(id: number): Promise<boolean> {
    const result = await this.dataSource.manager.delete(Suggestion, id);

    return result.affected === 1;
  }
}

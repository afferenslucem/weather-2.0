import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Suggestion } from '../../domain/suggestion.entity.js';
import type {
  SuggestionCreateDTO,
  SuggestionDTO,
  SuggestionSwapDTO,
  SuggestionSwapResult,
  SuggestionWithCityDTO,
} from '../domain/index.ts';

@Injectable()
export class SuggestionRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  public async list(): Promise<SuggestionWithCityDTO[]> {
    const suggestions = (await this.dataSource.manager.find(Suggestion, {
      relations: { city: true },
    })) as (Suggestion & SuggestionWithCityDTO)[];

    return this.sortSuggestions(suggestions).map(({ id, cityId, order, city }) => ({
      id,
      cityId,
      order,
      city,
    }));
  }

  public async create({
    cityId,
    order,
  }: SuggestionCreateDTO): Promise<SuggestionDTO> {
    const { id } = await this.dataSource.manager.save(Suggestion, { cityId, order });

    return { id, cityId, order };
  }

  public swap({
    fromIndex,
    toIndex,
    expectedIds,
  }: SuggestionSwapDTO): Promise<SuggestionSwapResult> {
    return this.dataSource.transaction<SuggestionSwapResult>(async (manager) => {
      await manager.query('LOCK TABLE "suggestion" IN SHARE ROW EXCLUSIVE MODE');

      const sorted = this.sortSuggestions(await manager.find(Suggestion));
      const from = sorted[fromIndex];
      const to = sorted[toIndex];

      if (expectedIds && (from?.id !== expectedIds[0] || to?.id !== expectedIds[1])) {
        return 'listChanged';
      }

      if (!from || !to) {
        return 'outOfRange';
      }

      await manager.update(Suggestion, from.id, {
        order: to.order,
        orderTieBreaker: to.orderTieBreaker ?? to.id,
      });
      await manager.update(Suggestion, to.id, {
        order: from.order,
        orderTieBreaker: from.orderTieBreaker ?? from.id,
      });

      return 'swapped';
    });
  }

  public async delete(id: number): Promise<boolean> {
    const result = await this.dataSource.manager.delete(Suggestion, id);

    return result.affected === 1;
  }

  public async update(
    id: number,
    suggestion: SuggestionCreateDTO,
  ): Promise<boolean> {
    const result = await this.dataSource.manager.update(
      Suggestion,
      id,
      suggestion,
    );

    return result.affected === 1;
  }

  private sortSuggestions<T extends Suggestion>(suggestions: T[]): T[] {
    return suggestions.sort(
      (left, right) =>
        left.order - right.order ||
        (left.orderTieBreaker ?? left.id) - (right.orderTieBreaker ?? right.id),
    );
  }
}

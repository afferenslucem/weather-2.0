import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type {
  SuggestionCreateDTO,
  SuggestionDTO,
  SuggestionWithCityDTO,
} from '../domain/index.ts';
import { SuggestionRepository } from './suggestion.repository.js';

@Injectable()
export class SuggestionService {
  constructor(
    @Inject(SuggestionRepository)
    private readonly repository: SuggestionRepository,
  ) {}

  public list(): Promise<SuggestionWithCityDTO[]> {
    return this.repository.list();
  }

  public async create(suggestion: SuggestionCreateDTO): Promise<SuggestionDTO> {
    try {
      return await this.repository.create(suggestion);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { constraint } = error.driverError as Error & {
          constraint?: string;
        };

        switch (constraint) {
          case 'UQ_suggestion_city_id':
            throw new ConflictException(
              `City ${suggestion.cityId} is already suggested`,
            );
          case 'UQ_suggestion_order':
            throw new ConflictException(
              `Suggestion order ${suggestion.order} is already in use`,
            );
          case 'FK_suggestion_city':
            throw new NotFoundException(`City ${suggestion.cityId} not found`);
        }
      }

      throw error;
    }
  }

  public async delete(id: number): Promise<void> {
    if (!(await this.repository.delete(id))) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }
  }
}

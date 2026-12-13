import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type {
  SuggestionCreateDTO,
  SuggestionDTO,
  SuggestionSwapDTO,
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
      this.throwWriteError(error, suggestion);
    }
  }

  public async update(
    id: number,
    suggestion: SuggestionCreateDTO,
  ): Promise<void> {
    const updated = await this.repository
      .update(id, suggestion)
      .catch((error: unknown) => this.throwWriteError(error, suggestion));

    if (!updated) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }
  }

  public async swap(indices: SuggestionSwapDTO): Promise<void> {
    const result = await this.repository.swap(indices);

    if (result === 'listChanged') {
      throw new ConflictException({
        statusCode: 409,
        error: 'Conflict',
        code: 'SUGGESTION_LIST_CHANGED',
        message: 'The suggestion list has changed',
      });
    }

    if (result === 'outOfRange') {
      throw new BadRequestException('Suggestion index is out of range');
    }
  }

  public async delete(id: number): Promise<void> {
    if (!(await this.repository.delete(id))) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }
  }

  private throwWriteError(
    error: unknown,
    suggestion: SuggestionCreateDTO,
  ): never {
    if (error instanceof QueryFailedError) {
      const { constraint } = error.driverError as Error & { constraint?: string };

      switch (constraint) {
        case 'UQ_suggestion_city_id':
          throw new ConflictException({
            statusCode: 409,
            error: 'Conflict',
            code: 'SUGGESTION_CITY_TAKEN',
            message: `City ${suggestion.cityId} is already suggested`,
          });
        case 'FK_suggestion_city':
          throw new NotFoundException({
            statusCode: 404,
            error: 'Not Found',
            code: 'SUGGESTION_CITY_NOT_FOUND',
            message: `City ${suggestion.cityId} not found`,
          });
      }
    }

    throw error;
  }
}

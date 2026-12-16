import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Public } from '../auth/index.ts';
import { CacheResponse } from '../cache/index.ts';
import {
  SUGGESTION_LIST_CACHE_KEY,
  suggestionCreateSchema,
  suggestionIdParamSchema,
  suggestionSwapSchema,
  type SuggestionCreateDTO,
  type SuggestionDTO,
  type SuggestionSwapDTO,
  type SuggestionWithCityDTO,
} from './domain/index.ts';
import { SuggestionService } from './services/index.ts';

@Controller('suggestions')
@UseGuards(AuthGuard)
export class SuggestionController {
  constructor(
    @Inject(SuggestionService) private readonly suggestions: SuggestionService,
  ) {}

  @Get()
  @Public()
  @CacheResponse({ key: SUGGESTION_LIST_CACHE_KEY, ttl: 5 * 60 })
  public list(): Promise<SuggestionWithCityDTO[]> {
    return this.suggestions.list();
  }

  @Post()
  public create(
    @Body({ schema: suggestionCreateSchema }) suggestion: SuggestionCreateDTO,
  ): Promise<SuggestionDTO> {
    return this.suggestions.create(suggestion);
  }

  @Post('swap')
  @HttpCode(204)
  public swap(
    @Body({ schema: suggestionSwapSchema }) indices: SuggestionSwapDTO,
  ): Promise<void> {
    return this.suggestions.swap(indices);
  }

  @Put(':id')
  @HttpCode(204)
  public update(
    @Param('id', { schema: suggestionIdParamSchema }) id: number,
    @Body({ schema: suggestionCreateSchema }) suggestion: SuggestionCreateDTO,
  ): Promise<void> {
    return this.suggestions.update(id, suggestion);
  }

  @Delete(':id')
  @HttpCode(204)
  public delete(
    @Param('id', { schema: suggestionIdParamSchema }) id: number,
  ): Promise<void> {
    return this.suggestions.delete(id);
  }
}

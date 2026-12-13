import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Public } from '../auth/index.ts';
import {
  suggestionCreateSchema,
  suggestionIdParamSchema,
  type SuggestionCreateDTO,
  type SuggestionDTO,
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
  public list(): Promise<SuggestionWithCityDTO[]> {
    return this.suggestions.list();
  }

  @Post()
  public create(
    @Body({ schema: suggestionCreateSchema }) suggestion: SuggestionCreateDTO,
  ): Promise<SuggestionDTO> {
    return this.suggestions.create(suggestion);
  }

  @Delete(':id')
  @HttpCode(204)
  public delete(
    @Param('id', { schema: suggestionIdParamSchema }) id: number,
  ): Promise<void> {
    return this.suggestions.delete(id);
  }
}

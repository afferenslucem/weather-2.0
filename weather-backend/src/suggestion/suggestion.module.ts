import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/index.ts';
import { CacheModule } from '../cache/index.ts';
import { SuggestionRepository, SuggestionService } from './services/index.ts';
import { SuggestionController } from './suggestion.controller.js';

@Module({
  imports: [AuthModule, CacheModule],
  controllers: [SuggestionController],
  providers: [SuggestionRepository, SuggestionService],
})
export class SuggestionModule {}

import { Module } from '@nestjs/common';
import { CoordinatesController } from './coordinates.controller.js';
import { CoordinatesRepository, CoordinatesService } from './services/index.ts';

@Module({
  controllers: [CoordinatesController],
  providers: [CoordinatesRepository, CoordinatesService],
  exports: [CoordinatesService],
})
export class CoordinatesModule {}

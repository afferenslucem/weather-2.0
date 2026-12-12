import { Module } from '@nestjs/common';
import { CoordinatesModule } from '../coordinates/index.ts';
import { CityController } from './city.controller.js';
import { CityRepository, CityService } from './services/index.ts';

@Module({
  imports: [CoordinatesModule],
  controllers: [CityController],
  providers: [CityRepository, CityService],
})
export class CityModule {}

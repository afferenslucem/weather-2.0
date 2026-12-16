import { Module } from '@nestjs/common';
import { CityController } from './city.controller.js';
import { CityRepository, CityService } from './services/index.ts';

@Module({
  controllers: [CityController],
  providers: [CityRepository, CityService],
  exports: [CityService],
})
export class CityModule {}

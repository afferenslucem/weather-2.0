import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/index.ts';
import { CoordinatesModule } from '../coordinates/index.ts';
import { CityController } from './city.controller.js';
import { CityRepository, CityService } from './services/index.ts';

@Module({
  imports: [AuthModule, CoordinatesModule],
  controllers: [CityController],
  providers: [CityRepository, CityService],
  exports: [CityService],
})
export class CityModule {}

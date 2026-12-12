import { Module } from '@nestjs/common';
import { CityModule } from '../city/index.ts';
import { WeatherService } from './services/index.ts';
import { WeatherController } from './weather.controller.ts';

@Module({
  imports: [CityModule],
  controllers: [WeatherController],
  providers: [WeatherService],
})
export class WeatherModule {}

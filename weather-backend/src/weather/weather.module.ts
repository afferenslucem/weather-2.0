import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CacheModule } from '../cache/index.ts';
import { CityModule } from '../city/index.ts';
import type { Config } from '../config/environment.ts';
import { OWMClient, WeatherService } from './services/index.ts';
import { WeatherController } from './weather.controller.ts';

@Module({
  imports: [CacheModule, CityModule],
  controllers: [WeatherController],
  providers: [
    WeatherService,
    {
      provide: OWMClient,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Config>) =>
        new OWMClient(
          'https://api.openweathermap.org/data/2.5',
          config.getOrThrow('OPEN_WEATHER_MAP_API_KEY', { infer: true }),
        ),
    },
  ],
})
export class WeatherModule {}

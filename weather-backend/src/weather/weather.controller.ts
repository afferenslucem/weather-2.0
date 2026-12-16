import { Controller, Get, Inject, Param } from '@nestjs/common';
import { CacheResponse } from '../cache/index.ts';
import { cityIdParamSchema } from '../city/index.ts';
import type { CityWeatherDTO } from './domain/index.ts';
import { WeatherService } from './services/index.ts';

@Controller('weather')
export class WeatherController {
  constructor(
    @Inject(WeatherService)
    private readonly weather: WeatherService,
  ) {}

  @Get(':cityId')
  @CacheResponse({
    key: ({ cityId }) => {
      const result = cityIdParamSchema.safeParse(cityId);

      return result.success ? `weather/${result.data}` : undefined;
    },
    ttl: 15 * 60,
  })
  public getWeather(
    @Param('cityId', { schema: cityIdParamSchema }) cityId: number,
  ): Promise<CityWeatherDTO> {
    return this.weather.getWeather(cityId);
  }
}

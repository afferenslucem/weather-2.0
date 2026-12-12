import { Controller, Get, Inject, Param } from '@nestjs/common';
import { CityService, cityIdParamSchema } from '../city/index.ts';
import type { CurrentWeatherDTO, WeatherForecastDTO } from './domain/index.ts';
import { WeatherService } from './services/index.ts';

@Controller('weather')
export class WeatherController {
  constructor(
    @Inject(WeatherService)
    private readonly weather: WeatherService,
    @Inject(CityService)
    private readonly cities: CityService,
  ) {}

  @Get('current/:cityId')
  public async getCurrent(
    @Param('cityId', { schema: cityIdParamSchema }) cityId: number,
  ): Promise<CurrentWeatherDTO> {
    const coordinates = await this.cities.getCoordinates(cityId);

    return this.weather.getCurrent(coordinates);
  }

  @Get('forecast/:cityId')
  public async getForecast(
    @Param('cityId', { schema: cityIdParamSchema }) cityId: number,
  ): Promise<WeatherForecastDTO> {
    const coordinates = await this.cities.getCoordinates(cityId);

    return this.weather.getForecast(coordinates);
  }
}

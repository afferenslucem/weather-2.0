import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CityService } from '../../city/index.ts';
import type { CoordinateDTO } from '../../coordinates/index.ts';
import { CurrentWeatherDTO, WeatherForecastDTO, type CityWeatherDTO } from '../domain/index.ts';
import { OWMClient } from './owm.client.ts';

@Injectable()
export class WeatherService {
  constructor(
    @Inject(OWMClient) private readonly client: OWMClient,
    @Inject(CityService) private readonly cities: CityService,
  ) {}

  public async getWeather(cityId: number): Promise<CityWeatherDTO> {
    const { name, countryCode, coordinates } = await this.cities.getWithCoordinates(cityId);
    const city = { id: cityId, name, countryCode };
    const [current, forecast] = await Promise.all([
      this.getCurrent(coordinates),
      this.getForecast(coordinates),
    ]);

    return { city, current, forecast };
  }

  private async getCurrent(
    coordinates: CoordinateDTO,
  ): Promise<CurrentWeatherDTO> {
    const response = await this.client.getCurrent(coordinates);

    return plainToInstance(CurrentWeatherDTO, response, {
      excludeExtraneousValues: true,
    });
  }

  private async getForecast(
    coordinates: CoordinateDTO,
  ): Promise<WeatherForecastDTO> {
    const response = await this.client.getForecast(coordinates);

    return plainToInstance(WeatherForecastDTO, response, {
      excludeExtraneousValues: true,
    });
  }
}

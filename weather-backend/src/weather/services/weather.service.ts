import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import type { CoordinateDTO } from '../../coordinates/index.ts';
import { CurrentWeatherDTO, WeatherForecastDTO } from '../domain/index.ts';
import { OWMClient } from './owm.client.ts';

@Injectable()
export class WeatherService {
  constructor(@Inject(OWMClient) private readonly client: OWMClient) {}

  public async getCurrent(
    coordinates: CoordinateDTO,
  ): Promise<CurrentWeatherDTO> {
    const response = await this.client.getCurrent(coordinates);

    return plainToInstance(CurrentWeatherDTO, response, {
      excludeExtraneousValues: true,
    });
  }

  public async getForecast(
    coordinates: CoordinateDTO,
  ): Promise<WeatherForecastDTO> {
    const response = await this.client.getForecast(coordinates);

    return plainToInstance(WeatherForecastDTO, response, {
      excludeExtraneousValues: true,
    });
  }
}

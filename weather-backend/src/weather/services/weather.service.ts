import {
  BadGatewayException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import type { Config } from '../../config/environment.ts';
import type { CoordinateDTO } from '../../coordinates/index.ts';
import { CurrentWeatherDTO, WeatherForecastDTO } from '../domain/index.ts';

@Injectable()
export class WeatherService {
  constructor(
    @Inject(ConfigService)
    private readonly config: ConfigService<Config>,
  ) {}

  public async getCurrent(
    coordinates: CoordinateDTO,
  ): Promise<CurrentWeatherDTO> {
    const response = await this.request('weather', coordinates);
    const weather = plainToInstance(CurrentWeatherDTO, response, {
      excludeExtraneousValues: true,
    });

    return weather;
  }

  public async getForecast(
    coordinates: CoordinateDTO,
  ): Promise<WeatherForecastDTO> {
    const response = await this.request('forecast', coordinates);
    const forecast = plainToInstance(WeatherForecastDTO, response, {
      excludeExtraneousValues: true,
    });

    return forecast;
  }

  private async request(
    endpoint: 'weather' | 'forecast',
    { latitude, longitude }: CoordinateDTO,
  ): Promise<Record<string, unknown>> {
    const apiKey = this.config.get('OPEN_WEATHER_MAP_API_KEY', { infer: true });

    if (!apiKey?.trim()) {
      throw new ServiceUnavailableException('Weather service is unavailable');
    }

    const url = new URL(`https://api.openweathermap.org/data/2.5/${endpoint}`);

    url.search = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      appid: apiKey.trim(),
      units: 'metric',
      lang: 'ru',
    }).toString();

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });

      if (!response.ok) {
        throw new BadGatewayException('OpenWeatherMap request failed');
      }

      const data: unknown = await response.json();

      if (
        !data ||
        typeof data !== 'object' ||
        (endpoint === 'weather'
          ? !('dt' in data) || typeof data.dt !== 'number'
          : !('list' in data) || !Array.isArray(data.list))
      ) {
        throw new BadGatewayException('Invalid OpenWeatherMap response');
      }

      return data as Record<string, unknown>;
    } catch (error) {
      if (error instanceof BadGatewayException) {
        throw error;
      }

      throw new BadGatewayException('OpenWeatherMap request failed');
    }
  }
}

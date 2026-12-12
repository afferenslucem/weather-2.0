import { BadGatewayException } from '@nestjs/common';
import axios, { type AxiosInstance } from 'axios';
import { z } from 'zod';
import type { CoordinateDTO } from '../../coordinates/index.ts';

const currentResponseSchema = z.looseObject({ dt: z.number() });
const forecastResponseSchema = z.looseObject({
  list: z.array(currentResponseSchema),
});

export class OWMClient {
  private readonly http: AxiosInstance;

  constructor(
    baseURL: string,
    private readonly apiKey: string,
  ) {
    this.http = axios.create({
      baseURL,
      timeout: 5000,
      responseType: 'json',
      transitional: { silentJSONParsing: false },
    });
  }

  public getCurrent(
    coordinates: CoordinateDTO,
  ): Promise<Record<string, unknown>> {
    return this.request('weather', coordinates, currentResponseSchema);
  }

  public getForecast(
    coordinates: CoordinateDTO,
  ): Promise<Record<string, unknown>> {
    return this.request('forecast', coordinates, forecastResponseSchema);
  }

  private async request(
    endpoint: string,
    { latitude, longitude }: CoordinateDTO,
    schema: z.ZodType<Record<string, unknown>>,
  ): Promise<Record<string, unknown>> {
    const data = await this.load(endpoint, latitude, longitude);
    const result = schema.safeParse(data);

    if (!result.success) {
      throw new BadGatewayException('Invalid OpenWeatherMap response');
    }

    return result.data;
  }

  private async load(
    endpoint: string,
    latitude: number,
    longitude: number,
  ): Promise<unknown> {
    try {
      const { data } = await this.http.get<unknown>(endpoint, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: this.apiKey,
          units: 'metric',
          lang: 'ru',
        },
      });

      return data;
    } catch {
      throw new BadGatewayException('OpenWeatherMap request failed');
    }
  }
}

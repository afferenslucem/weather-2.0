import { BadGatewayException, Logger } from '@nestjs/common';
import axios, { type AxiosInstance } from 'axios';
import { z } from 'zod';
import type { CoordinateDTO } from '../../city/index.ts';
import { getRequestLogContext } from '../../logging/index.ts';

const currentResponseSchema = z.looseObject({ dt: z.number() });
const forecastResponseSchema = z.looseObject({
  list: z.array(currentResponseSchema),
});

export class OWMClient {
  private readonly logger = new Logger(OWMClient.name);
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
      this.logger.warn({
        event: 'weather.api.invalid_response',
        ...getRequestLogContext(),
        endpoint,
      });

      throw new BadGatewayException('Invalid OpenWeatherMap response');
    }

    return result.data;
  }

  private async load(
    endpoint: string,
    latitude: number,
    longitude: number,
  ): Promise<unknown> {
    const context = { ...getRequestLogContext(), endpoint };
    const started = performance.now();

    this.logger.debug({ event: 'weather.api.request', ...context });

    try {
      const { data, status } = await this.http.get<unknown>(endpoint, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: this.apiKey,
          units: 'metric',
          lang: 'ru',
        },
      });

      this.logger.log({
        event: 'weather.api.response',
        ...context,
        status,
        durationMs: Math.round(performance.now() - started),
      });

      return data;
    } catch (error) {
      this.logger.warn({
        event: 'weather.api.failed',
        ...context,
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
        durationMs: Math.round(performance.now() - started),
      });

      throw new BadGatewayException('OpenWeatherMap request failed');
    }
  }
}

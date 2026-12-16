import { resolve } from 'node:path';
import {
  type DynamicModule,
  type MiddlewareConsumer,
  Module,
  type NestModule,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/index.ts';
import { CityModule } from './city/index.ts';
import { validateEnvironment } from './config/environment.js';
import { City } from './domain/city.entity.js';
import { Coordinate } from './domain/coordinate.entity.js';
import { Suggestion } from './domain/suggestion.entity.js';
import { HealthCheckModule } from './health-check/index.ts';
import { requestLogging } from './logging/index.ts';
import { RedisModule } from './redis/index.ts';
import { SuggestionModule } from './suggestion/index.ts';
import { WeatherModule } from './weather/index.ts';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(import.meta.dirname, '../../.env'),
      validate: validateEnvironment,
    }),
    configuteDB(),
    RedisModule,
    AuthModule,
    CityModule,
    SuggestionModule,
    HealthCheckModule,
    WeatherModule,
  ],
  providers: [{ provide: APP_PIPE, useClass: StandardSchemaValidationPipe }],
})
export class AppModule implements NestModule {
  public configure(consumer: MiddlewareConsumer): void {
    consumer.apply(requestLogging).forRoutes('{*path}');
  }
}

function configuteDB(): DynamicModule {
  return TypeOrmModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (
      config: ConfigService<ReturnType<typeof validateEnvironment>>,
    ) => ({
      type: 'postgres',
      host: config.get('WEATHER_DB_HOST', { infer: true }),
      port: config.get('WEATHER_DB_PORT', { infer: true }),
      username: config.get('WEATHER_DB_USER', { infer: true }),
      password: config.get('WEATHER_DB_PASSWORD', { infer: true }),
      database: config.get('WEATHER_DB_NAME', { infer: true }),
      entities: [City, Coordinate, Suggestion],
      synchronize: false,
    }),
  });
}

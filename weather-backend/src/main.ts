import { ConsoleLogger, type LogLevel } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Config } from './config/environment.ts';

const logLevels: Record<Config['LOG_LEVEL'], LogLevel[]> = {
  debug: ['debug', 'log', 'warn', 'error', 'fatal'],
  info: ['log', 'warn', 'error', 'fatal'],
  warn: ['warn', 'error', 'fatal'],
  error: ['error', 'fatal'],
};

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config =
    app.get<ConfigService<Config & { PORT?: string }, true>>(ConfigService);

  app.useLogger(
    new ConsoleLogger({
      json: true,
      logLevels: logLevels[config.get('LOG_LEVEL', { infer: true })],
    }),
  );
  app.enableShutdownHooks();

  await app.listen(config.get<string>('PORT') ?? 3000);
}
await bootstrap();

import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import type { Config } from '../../config/environment.ts';

type RedisClient = ReturnType<typeof createClient>;

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: RedisClient;
  private connecting?: Promise<RedisClient>;

  constructor(config: ConfigService<Config, true>) {
    this.client = createClient({
      socket: {
        connectTimeout: 1000,
        reconnectStrategy: false,
        host: config.get('REDIS_HOST', { infer: true }),
        port: config.get('REDIS_PORT', { infer: true }),
      },
      password: config.get('REDIS_PASSWORD', { infer: true }),
      disableOfflineQueue: true,
      commandOptions: { timeout: 1000 },
    });

    this.client.on('error', (error: Error) => this.logger.warn(error.message));
  }

  public async getClient(): Promise<RedisClient> {
    if (this.connecting) {
      return this.connecting;
    }

    if (this.client.isOpen) {
      return this.client;
    }

    this.connecting = this.client.connect().finally(() => {
      this.connecting = undefined;
    });

    return this.connecting;
  }

  public onModuleDestroy(): void {
    if (this.client.isOpen) {
      this.client.destroy();
    }
  }
}

import { Inject, Injectable, Logger } from '@nestjs/common';
import { getRequestLogContext } from '../../logging/index.ts';
import { RedisService } from '../../redis/index.ts';

@Injectable()
export class CacheClient {
  private readonly logger = new Logger(CacheClient.name);

  constructor(@Inject(RedisService) private readonly redis: RedisService) {}

  public async get<TData>(key: string): Promise<TData | undefined> {
    try {
      const client = await this.redis.getClient();
      const value = await client.get(key);

      return value === null ? undefined : (JSON.parse(value) as TData);
    } catch (error) {
      this.logFailure('read', key, error);

      return undefined;
    }
  }

  public async set<TData>(
    key: string,
    data: TData,
    ttl: number,
  ): Promise<boolean> {
    try {
      const client = await this.redis.getClient();

      await client.set(key, JSON.stringify(data), {
        expiration: { type: 'EX', value: ttl },
      });

      return true;
    } catch (error) {
      this.logFailure('write', key, error);

      return false;
    }
  }

  public async delete(key: string): Promise<boolean> {
    try {
      const client = await this.redis.getClient();

      await client.del(key);

      return true;
    } catch (error) {
      this.logFailure('delete', key, error);

      return false;
    }
  }

  private logFailure(
    operation: 'read' | 'write' | 'delete',
    key: string,
    error: unknown,
  ): void {
    this.logger.warn({
      event: 'cache.operation_failed',
      ...getRequestLogContext(),
      operation,
      key,
      errorType: error instanceof Error ? error.name : undefined,
    });
  }
}

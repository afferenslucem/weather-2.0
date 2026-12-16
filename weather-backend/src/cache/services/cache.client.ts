import { Inject, Injectable, Logger } from '@nestjs/common';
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
      this.logger.warn('Could not read from the Redis cache', error);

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
      this.logger.warn('Could not write to the Redis cache', error);

      return false;
    }
  }

  public async delete(key: string): Promise<boolean> {
    try {
      const client = await this.redis.getClient();

      await client.del(key);

      return true;
    } catch (error) {
      this.logger.warn('Could not delete from the Redis cache', error);

      return false;
    }
  }
}

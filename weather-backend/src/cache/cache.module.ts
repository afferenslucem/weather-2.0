import { Module } from '@nestjs/common';
import { RedisModule } from '../redis/index.ts';
import { CacheInterceptor } from './cache.interceptor.ts';
import { CacheClient, CacheService } from './services/index.ts';

@Module({
  imports: [RedisModule],
  providers: [CacheClient, CacheService, CacheInterceptor],
  exports: [CacheService, CacheInterceptor],
})
export class CacheModule {}

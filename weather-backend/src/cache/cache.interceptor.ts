import {
  applyDecorators,
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { defer, lastValueFrom, type Observable } from 'rxjs';
import { CacheService } from './services/index.ts';

type CacheOptions = {
  key: string | ((params: Request['params']) => string | undefined);
  ttl: number;
};

const CacheMetadata = Reflector.createDecorator<CacheOptions>();

export function CacheResponse(options: CacheOptions): MethodDecorator {
  return applyDecorators(
    CacheMetadata(options),
    UseInterceptors(CacheInterceptor),
  );
}

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(
    @Inject(CacheService) private readonly cache: CacheService,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  public intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const options = this.reflector.get(CacheMetadata, context.getHandler());
    const { params } = context.switchToHttp().getRequest<Request>();
    const key =
      typeof options.key === 'string' ? options.key : options.key(params);

    if (key === undefined) {
      return next.handle();
    }

    return defer(() =>
      this.cache.getOrLoad(key, options.ttl, () =>
        lastValueFrom(next.handle()),
      ),
    );
  }
}

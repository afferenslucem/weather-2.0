import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const requests = new AsyncLocalStorage<{ requestId: string }>();
const logger = new Logger('HttpRequest');

export function getRequestLogContext(): { requestId?: string } {
  return requests.getStore() ?? {};
}

export function requestLogging(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  const [path] = request.originalUrl.split('?', 1);

  response.setHeader('X-Request-Id', requestId);

  if (path && /^\/health\/?$/i.test(path)) {
    requests.run({ requestId }, next);

    return;
  }

  const requestLog = { requestId, method: request.method, path };
  const started = performance.now();

  response.once('finish', () => {
    const status = response.statusCode;
    const event = {
      event: 'http.response',
      ...requestLog,
      status,
      durationMs: Math.round(performance.now() - started),
    };

    if (status >= 500) {
      logger.error(event);
    } else if (status >= 400) {
      logger.warn(event);
    } else {
      logger.log(event);
    }
  });

  requests.run({ requestId }, () => {
    logger.debug({ event: 'http.request', ...requestLog });
    next();
  });
}

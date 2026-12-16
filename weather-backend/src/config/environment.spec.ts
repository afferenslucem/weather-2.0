import { describe, expect, it } from 'vitest';
import { validateEnvironment } from './environment.ts';

describe('Redis environment', () => {
  const environment = { OPEN_WEATHER_MAP_API_KEY: '' };

  it('defaults to the local Compose endpoint', () => {
    expect(validateEnvironment(environment)).toMatchObject({
      REDIS_HOST: '127.0.0.1',
      REDIS_PORT: 6379,
    });
  });

  it('parses the Compose backend settings', () => {
    expect(
      validateEnvironment({
        ...environment,
        REDIS_HOST: 'redis',
        REDIS_PORT: '6379',
        REDIS_PASSWORD: 'test-password',
      }),
    ).toMatchObject({
      REDIS_HOST: 'redis',
      REDIS_PORT: 6379,
      REDIS_PASSWORD: 'test-password',
    });
  });

  it('treats a blank password as unset', () => {
    expect(
      validateEnvironment({ ...environment, REDIS_PASSWORD: '' })
        .REDIS_PASSWORD,
    ).toBeUndefined();
  });

  it.each(['0', '65536', 'invalid'])('rejects Redis port %s', (port) => {
    expect(() =>
      validateEnvironment({ ...environment, REDIS_PORT: port }),
    ).toThrow();
  });
});

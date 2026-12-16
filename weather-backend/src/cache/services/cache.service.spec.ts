import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CacheService } from '../index.ts';

describe('CacheService', () => {
  const key = 'suggestions';
  const ttl = 300;
  const client = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };
  let cache: CacheService;

  beforeEach(() => {
    client.get.mockReset().mockResolvedValue(undefined);
    client.set.mockReset().mockResolvedValue(true);
    client.delete.mockReset().mockResolvedValue(true);

    cache = new CacheService(client);
  });

  it('returns the same pending promise and loads a missing value once', async () => {
    const load = vi.fn().mockResolvedValue(['city']);
    const first = cache.getOrLoad(key, ttl, load);
    const second = cache.getOrLoad(key, ttl, load);

    expect(first).toBe(second);
    await expect(first).resolves.toEqual(['city']);
    expect(client.get).toHaveBeenCalledExactlyOnceWith(key);
    expect(load).toHaveBeenCalledOnce();
    expect(client.set).toHaveBeenCalledExactlyOnceWith(key, ['city'], ttl);
  });

  it('releases a rejected load so a subsequent request can retry', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('upstream'))
      .mockResolvedValueOnce('fresh');

    await expect(cache.getOrLoad(key, ttl, load)).rejects.toThrow('upstream');
    expect(client.set).not.toHaveBeenCalled();
    await expect(cache.getOrLoad(key, ttl, load)).resolves.toBe('fresh');
  });

  it('does not restore an old result after invalidation', async () => {
    const old = Promise.withResolvers<string>();
    const started = Promise.withResolvers<void>();
    const first = cache.getOrLoad(key, ttl, () => {
      started.resolve();

      return old.promise;
    });

    await started.promise;

    await cache.invalidate(key);
    await expect(
      cache.getOrLoad(key, ttl, () => Promise.resolve('fresh')),
    ).resolves.toBe('fresh');

    old.resolve('old');
    await expect(first).resolves.toBe('old');
    expect(client.delete).toHaveBeenCalledExactlyOnceWith(key);
    expect(client.set).toHaveBeenCalledExactlyOnceWith(key, 'fresh', ttl);
  });

  it('deletes the key after a write already sent to Redis finishes', async () => {
    const write = Promise.withResolvers<boolean>();
    const started = Promise.withResolvers<void>();

    client.set.mockImplementationOnce(() => {
      started.resolve();

      return write.promise;
    });

    const first = cache.getOrLoad(key, ttl, () => Promise.resolve('old'));

    await started.promise;

    const invalidated = cache.invalidate(key);

    expect(client.delete).not.toHaveBeenCalled();
    write.resolve(true);

    await invalidated;

    await expect(first).resolves.toBe('old');
    expect(client.delete).toHaveBeenCalledExactlyOnceWith(key);
  });

  it('bypasses a possibly stale value after Redis fails to delete it', async () => {
    client.delete.mockResolvedValueOnce(false);
    client.get.mockResolvedValueOnce('old');

    await cache.invalidate(key);
    await expect(
      cache.getOrLoad(key, ttl, () => Promise.resolve('fresh')),
    ).resolves.toBe('fresh');
    expect(client.get).not.toHaveBeenCalled();
    expect(client.set).toHaveBeenCalledExactlyOnceWith(key, 'fresh', ttl);
  });
});

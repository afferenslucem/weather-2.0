import { Inject, Injectable } from '@nestjs/common';
import { CacheClient } from './cache.client.ts';

@Injectable()
export class CacheService {
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly writes = new Map<string, Promise<boolean>>();
  private readonly invalidations = new Map<string, Promise<boolean>>();

  constructor(
    @Inject(CacheClient)
    private readonly client: Pick<CacheClient, 'get' | 'set' | 'delete'>,
  ) {}

  public getOrLoad<TData>(
    key: string,
    ttl: number,
    load: () => Promise<TData>,
  ): Promise<TData> {
    const pending = this.inFlight.get(key);

    if (pending) {
      return pending as Promise<TData>;
    }

    return this.holdData(key, (hold) => this.readOrLoad(key, ttl, load, hold));
  }

  public async invalidate(key: string): Promise<void> {
    this.inFlight.delete(key);

    const write = this.writes.get(key);
    const previous = this.invalidations.get(key);
    const deletion = Promise.all([write, previous]).then(() =>
      this.client.delete(key),
    );

    this.invalidations.set(key, deletion);

    if ((await deletion) && this.invalidations.get(key) === deletion) {
      this.invalidations.delete(key);
    }
  }

  private holdData<TData>(
    key: string,
    load: (hold: Promise<TData>) => Promise<TData>,
  ): Promise<TData> {
    const hold: Promise<TData> = Promise.resolve()
      .then(() => load(hold))
      .finally(() => {
        if (this.inFlight.get(key) === hold) {
          this.inFlight.delete(key);
        }
      });

    this.inFlight.set(key, hold);

    return hold;
  }

  private async readOrLoad<TData>(
    key: string,
    ttl: number,
    load: () => Promise<TData>,
    hold: Promise<TData>,
  ): Promise<TData> {
    const deletion = this.invalidations.get(key);
    const cached = await this.readCachedData<TData>(key, deletion);

    if (cached !== undefined) {
      return cached;
    }

    const data = await load();
    const canWrite = this.inFlight.get(key) === hold && data !== undefined;

    if (canWrite) {
      await this.writeData(key, data, ttl, deletion);
    }

    return data;
  }

  private async readCachedData<TData>(
    key: string,
    deletion: Promise<boolean> | undefined,
  ): Promise<TData | undefined> {
    const canReadCache = await this.checkDeletion(deletion);

    if (!canReadCache) {
      return undefined;
    }

    return this.client.get<TData>(key);
  }

  private async checkDeletion(
    deletion: Promise<boolean> | undefined,
  ): Promise<boolean> {
    return deletion === undefined || (await deletion);
  }

  private async writeData<TData>(
    key: string,
    data: TData,
    ttl: number,
    deletion: Promise<boolean> | undefined,
  ): Promise<void> {
    const write = this.client.set(key, data, ttl);

    this.writes.set(key, write);

    const written = await write;

    this.writes.delete(key);

    if (written && this.invalidations.get(key) === deletion) {
      this.invalidations.delete(key);
    }
  }
}

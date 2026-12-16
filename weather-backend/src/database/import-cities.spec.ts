import { readFile } from 'node:fs/promises';
import { expect, it, vi } from 'vitest';

const { query } = vi.hoisted(() => ({ query: vi.fn() }));

vi.mock('node:fs/promises', () => ({ readFile: vi.fn() }));
vi.mock('./data-source.js', () => ({
  default: {
    initialize: vi.fn(),
    transaction: (run: (manager: { query: typeof query }) => unknown) =>
      run({ query }),
    destroy: vi.fn(),
  },
}));

it('omits placeholder names from the database batch', async () => {
  const city = { country: 'RU', coord: { lon: 39.7, lat: 47.3 } };
  const names = ['-', ' - ', 'Rostov-on-Don'];

  vi.mocked(readFile).mockResolvedValue(
    Buffer.from(JSON.stringify(names.map((name) => ({ ...city, name })))),
  );
  query
    .mockResolvedValueOnce([{ digest: 'test' }])
    .mockResolvedValueOnce([{ id: 1 }]);

  await import('./import-cities.ts');

  expect(query).toHaveBeenCalledTimes(2);
  expect(query).toHaveBeenNthCalledWith(2, expect.any(String), [
    JSON.stringify([
      { name: 'Rostov-on-Don', country: 'RU', lon: 39.7, lat: 47.3 },
    ]),
  ]);
});

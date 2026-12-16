import axios, { type InternalAxiosRequestConfig } from 'axios'
import { expect, it, vi } from 'vitest'
import { SuggestionClient } from './SuggestionClient'

it('uses the configured HTTP transport for reads and all mutations', async () => {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
    config,
    data: [],
    headers: {},
    status: 200,
    statusText: 'OK',
  }))
  const http = axios.create({ baseURL: 'https://backend.example', adapter })
  const client = new SuggestionClient(http)
  const { signal } = new AbortController()
  const suggestion = { cityId: 30872, order: 1 }

  await client.list(signal)
  await client.create(suggestion, signal)
  await client.update(10, suggestion, signal)
  await client.swap(0, 1, [10, 11], signal)
  await client.delete(10, signal)

  expect(adapter.mock.calls.map(([config]) => [config.method, http.getUri(config), config.signal])).toEqual([
    ['get', 'https://backend.example/suggestions', signal],
    ['post', 'https://backend.example/suggestions', signal],
    ['put', 'https://backend.example/suggestions/10', signal],
    ['post', 'https://backend.example/suggestions/swap', signal],
    ['delete', 'https://backend.example/suggestions/10', signal],
  ])
})

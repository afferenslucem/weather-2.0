import axios, { AxiosHeaders } from 'axios'
import { afterEach, expect, it, vi } from 'vitest'
import { SearchClient } from './index'

afterEach(() => {
  vi.restoreAllMocks()
})

it.each([
  ['', { countryCode: 'RU' }],
  ['  Чел ', { countryCode: 'RU', name: 'Чел' }],
] as const)('searches cities for "%s"', async (text, filters) => {
  const cities = [{ id: 30872, name: 'Челябинск', countryCode: 'RU' }]
  const request = vi.spyOn(axios, 'request').mockResolvedValue({
    data: cities,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
  const { signal } = new AbortController()

  await expect(new SearchClient().searchCities('RU', text, signal)).resolves.toEqual(cities)
  expect(request).toHaveBeenCalledWith({
    method: 'QUERY',
    url: '/cities/search',
    data: filters,
    signal,
  })
})

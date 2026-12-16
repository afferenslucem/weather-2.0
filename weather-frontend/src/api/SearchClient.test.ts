import axios, { AxiosHeaders } from 'axios'
import { afterEach, expect, it, vi } from 'vitest'
import { SearchClient } from './index'

const http = axios.create()

afterEach(() => {
  vi.restoreAllMocks()
})

it.each([
  {},
  { countryCode: 'RU' },
  { name: 'Чел' },
  { countryCode: 'RU', name: 'Чел', page: 2, pageSize: 10 },
])('searches cities with %j', async request => {
  const cities = [{ id: 30872, name: 'Челябинск', countryCode: 'RU' }]
  const query = vi.spyOn(http, 'query').mockResolvedValue({
    data: cities,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
  const { signal } = new AbortController()

  await expect(new SearchClient(http).searchCities(request, signal)).resolves.toEqual(cities)
  expect(query).toHaveBeenCalledWith('/cities/search', request, { signal })
})

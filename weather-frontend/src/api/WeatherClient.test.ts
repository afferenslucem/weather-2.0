import axios from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WeatherClient } from './index'

const http = axios.create()
const weather = new WeatherClient(http)

const current = {
  timestamp: 1_800_000_000,
  conditions: [{ iconCode: '01d', description: 'ясно' }],
  measurements: { temperature: 2, humidity: 75, pressure: 1013 },
  wind: { speed: 4 },
}

const period = {
  ...current,
  timestamp: current.timestamp + 10_800,
  measurements: { ...current.measurements, pressure: 1007 },
  precipitationProbability: 0.2,
}

const data = {
  city: { id: 30872, name: 'Челябинск', countryCode: 'RU' },
  current,
  forecast: { periods: [period], locationTimes: { utcOffsetSeconds: 18_000 } },
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('WeatherClient.getWeather', () => {
  it('requests the city with strict JSON parsing and forwards the abort signal', async () => {
    const request = vi.spyOn(http, 'get').mockResolvedValue({ data })
    const { signal } = new AbortController()

    await weather.getWeather(30872, signal)

    expect(request).toHaveBeenCalledExactlyOnceWith('/weather/30872', {
      signal,
      responseType: 'json',
      transitional: { silentJSONParsing: false },
    })
  })

  it('normalizes pressure for the current weather and forecast periods', async () => {
    vi.spyOn(http, 'get').mockResolvedValue({ data })

    await expect(weather.getWeather(30872)).resolves.toEqual({
      city: data.city,
      current: {
        ...current,
        measurements: { temperature: 2, humidity: 75, pressurePascals: 101_300 },
      },
      forecast: {
        locationTimes: data.forecast.locationTimes,
        periods: [{
          ...period,
          measurements: { temperature: 2, humidity: 75, pressurePascals: 100_700 },
        }],
      },
    })
  })

  it('rejects a response without forecast periods', async () => {
    vi.spyOn(http, 'get').mockResolvedValue({ data: { ...data, forecast: {} } })

    await expect(weather.getWeather(30872)).rejects.toThrow('Invalid weather response')
  })

  it('propagates the API error', async () => {
    const error = new axios.AxiosError('Request failed', 'ERR_BAD_RESPONSE')
    vi.spyOn(http, 'get').mockRejectedValue(error)

    await expect(weather.getWeather(30872)).rejects.toBe(error)
  })
})

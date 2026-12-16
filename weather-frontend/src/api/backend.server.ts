import axios from 'axios'
import { SuggestionClient } from './SuggestionClient'
import { WeatherClient } from './WeatherClient'

function parseBackendOrigin(value: string) {
  const url = URL.parse(value)

  if (!url || !/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(value)) {
    throw new Error('WEATHER_BACKEND_URL must be an HTTP(S) origin without credentials, a path, query, or fragment')
  }

  return url.origin
}

export const backendOrigin = parseBackendOrigin(process.env.WEATHER_BACKEND_URL ?? 'http://127.0.0.1:43000')

const backendHttp = axios.create({ baseURL: backendOrigin })
export const backendSuggestions = new SuggestionClient(backendHttp)
export const backendWeather = new WeatherClient(backendHttp)

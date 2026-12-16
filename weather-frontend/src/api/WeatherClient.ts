import type { AxiosInstance } from 'axios'
import type { City } from './SearchClient'

type WeatherSnapshot<Measurements> = {
  timestamp: number
  conditions: { iconCode: string; description: string }[]
  measurements: Measurements
  wind: { speed: number }
}

type Measurements = { temperature: number; humidity: number }
type ApiWeather = WeatherSnapshot<Measurements & { pressure: number }>
export type CurrentWeather = WeatherSnapshot<Measurements & { pressurePascals: number }>

export type CurrentWeatherReport<Weather = CurrentWeather> = Weather & {
  sunTimes?: { sunrise?: number; sunset?: number }
  utcOffsetSeconds: number
}

export type WeatherResponse<Weather = CurrentWeather> = {
  city: City
  current: CurrentWeatherReport<Weather>
  forecast: {
    periods: (Weather & { precipitationProbability: number })[]
    locationTimes: { utcOffsetSeconds: number }
  }
}

const pascalsPerHectopascal = 100

function normalizePressure<T extends ApiWeather>(weather: T) {
  const { measurements: { pressure, ...measurements }, ...snapshot } = weather

  return {
    ...snapshot,
    measurements: { ...measurements, pressurePascals: pressure * pascalsPerHectopascal },
  }
}

export class WeatherClient {
  private readonly http: AxiosInstance

  constructor(http: AxiosInstance) {
    this.http = http
  }

  getWeather = async (cityId: number, signal?: AbortSignal): Promise<WeatherResponse> => {
    const { data } = await this.http.get<WeatherResponse<ApiWeather>>(`/weather/${cityId}`, {
      signal,
      responseType: 'json',
      transitional: { silentJSONParsing: false },
    })

    if (!data?.city?.name || !data.current?.measurements || !data.current.wind ||
        !Array.isArray(data.forecast?.periods)) {
      throw new Error('Invalid weather response')
    }

    return {
      ...data,
      current: normalizePressure(data.current),
      forecast: {
        ...data.forecast,
        periods: data.forecast.periods.map(normalizePressure),
      },
    }
  }
}

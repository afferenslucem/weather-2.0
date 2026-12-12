import { useLoaderData, useNavigation, type LoaderFunctionArgs } from 'react-router'
import { WeatherClient } from '../api/WeatherClient'
import { ForecastCard } from '../components/ForecastCard'
import { ForecastCardSkeleton } from '../components/ForecastCardSkeleton'
import { WeatherCard } from '../components/WeatherCard'
import { WeatherCardSkeleton } from '../components/WeatherCardSkeleton'
import { Page } from '../layout/Page'
import './WeatherPage.css'

const weatherClient = new WeatherClient()
const forecastCount = 5
const forecastSlots = Array.from({ length: forecastCount }, (_, index) => index)

export async function weatherLoader({ params, request }: LoaderFunctionArgs) {
  const { id = '' } = params
  const cityId = Number(id)

  if (!/^\d+$/.test(id) || cityId < 1 || cityId > 2_147_483_647) {
    throw new Response(null, { status: 400 })
  }

  return weatherClient.getWeather(cityId, request.signal)
}

export function WeatherPage() {
  const { city, current, forecast } = useLoaderData<typeof weatherLoader>()
  const { state } = useNavigation()

  if (state === 'loading') {
    return <WeatherPageLoading />
  }

  const periods = forecast.periods.slice(0, forecastCount)

  return (
    <Page>
      <div className="weather-page-layout">
        <WeatherCard city={city} weather={current} />

        {periods.length > 0 && (
          <ol className="weather-page-layout__forecast" aria-label="Ближайшие периоды прогноза">
            {periods.map((period) => (
              <li key={period.timestamp}>
                <ForecastCard weather={period} utcOffsetSeconds={forecast.locationTimes.utcOffsetSeconds} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </Page>
  )
}

export function WeatherPageLoading() {
  return (
    <Page>
      <div className="weather-page-layout">
        <WeatherCardSkeleton />

        <ol className="weather-page-layout__forecast" aria-hidden="true">
          {forecastSlots.map((slot) => (
            <li key={slot}><ForecastCardSkeleton /></li>
          ))}
        </ol>
      </div>
    </Page>
  )
}

export function WeatherPageError() {
  return (
    <Page>
      <p role="alert">Не удалось загрузить погоду.</p>
    </Page>
  )
}

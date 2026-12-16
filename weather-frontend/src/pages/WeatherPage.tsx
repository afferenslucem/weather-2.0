import { useId, useRef, useState, type ReactNode } from 'react'
import { useLoaderData, useLocation, useNavigation, useRouteLoaderData, type LoaderFunctionArgs } from 'react-router'
import { SuggestionClient, WeatherClient, type City } from '../api'
import {
  ForecastCard,
  ForecastCardSkeleton,
  StatusBar,
  SuggestedCities,
  SuggestedCitiesToggle,
  ThemeToggle,
  WeatherCard,
  WeatherCardSkeleton,
} from '../components'
import { Page } from '../layout'
import '../styles/layout.css'
import './WeatherPage.css'

const weatherClient = new WeatherClient()
const suggestionClient = new SuggestionClient()
const forecastCount = 5
const forecastSlots = Array.from({ length: forecastCount }, (_, index) => index)

export const weatherSuggestionsRouteId = 'weather-suggestions'

export function weatherSuggestionsLoader({ request }: LoaderFunctionArgs) {
  const cities = suggestionClient.list(request.signal)
    .then(suggestions => suggestions.map(({ city }) => city))
    .catch(() => [])

  return { cities }
}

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

  const periods = forecast.periods.slice(0, forecastCount)

  return (
    <WeatherPageLayout city={city}>
      {state === 'loading' ? (
        <WeatherPageSkeleton />
      ) : (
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
      )}
    </WeatherPageLayout>
  )
}

export function WeatherPageLoading() {
  return (
    <WeatherPageLayout>
      <WeatherPageSkeleton />
    </WeatherPageLayout>
  )
}

function WeatherPageSkeleton() {
  return (
    <div className="weather-page-layout">
      <WeatherCardSkeleton />

      <ol className="weather-page-layout__forecast" aria-hidden="true">
        {forecastSlots.map((slot) => (
          <li key={slot}><ForecastCardSkeleton /></li>
        ))}
      </ol>
    </div>
  )
}

export function WeatherPageError() {
  return (
    <WeatherPageLayout>
      <p role="alert">Не удалось загрузить погоду.</p>
    </WeatherPageLayout>
  )
}

function WeatherPageLayout({ city, children }: { city?: City; children: ReactNode }) {
  const { key } = useLocation()
  const suggestions = useRouteLoaderData<typeof weatherSuggestionsLoader>(weatherSuggestionsRouteId)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)

  function closeSuggestions() {
    setSuggestionsOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div
      className="app-layout"
      onKeyDown={event => {
        if (suggestionsOpen && event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          closeSuggestions()
        }
      }}
    >
      <StatusBar key={key} city={city}>
        <SuggestedCitiesToggle
          ref={triggerRef}
          panelId={panelId}
          open={suggestionsOpen}
          onToggle={() => setSuggestionsOpen(open => !open)}
        />

        <ThemeToggle />
      </StatusBar>

      <div className="app-layout__weather">
        <Page>{children}</Page>

        <SuggestedCities
          id={panelId}
          cities={suggestions?.cities}
          open={suggestionsOpen}
          onClose={closeSuggestions}
        />
      </div>
    </div>
  )
}

import { useSuspenseQuery } from '@tanstack/react-query'
import { useId, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigation, useRouteLoaderData, useSubmit } from 'react-router'
import { browserWeather, weatherQueryOptions, type City } from '../api'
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
import { weatherSuggestionsRouteId } from '../routeIds'
import '../styles/layout.css'
import './WeatherPage.css'

const forecastCount = 5
const forecastSlots = Array.from({ length: forecastCount }, (_, index) => index)

export function WeatherPage({ cityId }: { cityId: number }) {
  const { data: { city, current, forecast } } = useSuspenseQuery(weatherQueryOptions(cityId, browserWeather.getWeather))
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
  const submit = useSubmit()
  const suggestions = useRouteLoaderData<{ cities: Promise<City[]> }>(weatherSuggestionsRouteId)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)

  function closeSuggestions() {
    setSuggestionsOpen(false)
    triggerRef.current?.focus()
  }

  function selectCity(cityId: number) {
    void submit({ cityId: String(cityId) }, { action: '/?index', method: 'post' })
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
      <StatusBar key={key} city={city} onCitySelect={selectCity}>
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
          onCitySelect={selectCity}
        />
      </div>
    </div>
  )
}

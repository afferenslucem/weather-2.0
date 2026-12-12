import { Pixel } from '@react-pixel-ui/react'
import { useId } from 'react'
import type { CurrentWeather, WeatherResponse } from '../api/WeatherClient'
import { useDarkScheme } from '../hooks/useDarkScheme'
import { Digit } from './Digit'
import { Pressure } from './Pressure'
import { weatherIcons } from './weatherIcons'
import './WeatherCard.css'

type WeatherCardProps = {
  city: WeatherResponse['city']
  weather: CurrentWeather
}

export function WeatherCard({ city, weather }: WeatherCardProps) {
  const isDark = useDarkScheme()
  const headingId = useId()
  const condition = weather.conditions?.[0]
  const icon = condition && weatherIcons[`../assets/icons/weather/${condition.iconCode}.svg`]

  return (
    <div className="weather-card-frame">
      <Pixel key={isDark ? 'dark' : 'light'} size={2}>
        <article className="weather-card" aria-labelledby={headingId}>
          <h1 id={headingId}>{city.name}</h1>

          {icon && <img className="weather-card__icon" src={icon} alt={condition?.description} />}
          {!icon && condition && <p>{condition.description}</p>}

          <p className="weather-card__temperature">
            <Digit value={weather.measurements.temperature} /> °C
          </p>

          <dl className="weather-card__details">
            <div>
              <dt>Давление</dt>
              <dd><Pressure pascals={weather.measurements.pressurePascals} /></dd>
            </div>

            <div>
              <dt>Влажность</dt>
              <dd><Digit value={weather.measurements.humidity} /> %</dd>
            </div>

            <div>
              <dt>Ветер</dt>
              <dd><Digit value={weather.wind.speed} /> м/с</dd>
            </div>
          </dl>
        </article>
      </Pixel>
    </div>
  )
}

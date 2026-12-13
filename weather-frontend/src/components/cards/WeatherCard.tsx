import { Pixel } from '@react-pixel-ui/react'
import { useId } from 'react'
import type { WeatherResponse } from '../../api'
import { useDarkScheme } from '../../hooks'
import sunrise from '../../assets/icons/weather/sunrise.svg'
import sunset from '../../assets/icons/weather/sunset.svg'
import { Humidity, LocalTime, Pressure, Temperature, Wind } from '../displays'
import { getWeatherIcon } from './weatherIcons'
import './WeatherCard.css'

type WeatherCardProps = {
  city: WeatherResponse['city']
  weather: WeatherResponse['current']
}

export function WeatherCard({ city, weather }: WeatherCardProps) {
  const isDark = useDarkScheme()
  const headingId = useId()
  const { sunTimes, utcOffsetSeconds } = weather
  const condition = weather.conditions?.[0]
  const icon = condition && getWeatherIcon(condition.iconCode)

  return (
    <div className="weather-card-frame">
      <Pixel key={isDark ? 'dark' : 'light'} size={2}>
        <article className="weather-card" aria-labelledby={headingId}>
          <h1 id={headingId}>{city.name}</h1>

          {icon && <img className="weather-card__icon" src={icon} alt={condition?.description} />}
          {!icon && condition && <p>{condition.description}</p>}

          <div className="weather-card__summary">
            {sunTimes?.sunrise != null && (
              <p>
                <img src={sunrise} alt="Восход" />
                <LocalTime timestamp={sunTimes.sunrise} utcOffsetSeconds={utcOffsetSeconds} />
              </p>
            )}
            <p className="weather-card__temperature">
              <Temperature celsius={weather.measurements.temperature} />
            </p>
            {sunTimes?.sunset != null && (
              <p>
                <img src={sunset} alt="Заход" />
                <LocalTime timestamp={sunTimes.sunset} utcOffsetSeconds={utcOffsetSeconds} />
              </p>
            )}
          </div>

          <dl className="weather-card__details">
            <div>
              <dt>Давление</dt>
              <dd><Pressure pascals={weather.measurements.pressurePascals} /></dd>
            </div>

            <div>
              <dt>Влажность</dt>
              <dd><Humidity percent={weather.measurements.humidity} /></dd>
            </div>

            <div>
              <dt>Ветер</dt>
              <dd><Wind metersPerSecond={weather.wind.speed} /></dd>
            </div>
          </dl>
        </article>
      </Pixel>
    </div>
  )
}

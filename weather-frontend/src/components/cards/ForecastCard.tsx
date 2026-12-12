import { Pixel } from '@react-pixel-ui/react'
import type { CurrentWeather } from '../../api'
import { useDarkScheme } from '../../hooks'
import { Humidity, LocalTime, Temperature, Wind } from '../displays'
import { getWeatherIcon } from './weatherIcons'
import './ForecastCard.css'

type ForecastCardProps = {
  weather: CurrentWeather
  utcOffsetSeconds: number
}

export function ForecastCard({ weather, utcOffsetSeconds }: ForecastCardProps) {
  const isDark = useDarkScheme()
  const condition = weather.conditions?.[0]
  const icon = condition && getWeatherIcon(condition.iconCode)

  return (
    <Pixel key={isDark ? 'dark' : 'light'} size={2}>
      <div className="forecast-card">
        {icon ? (
          <img className="forecast-card__icon" src={icon} alt={condition?.description} />
        ) : (
          <span className="forecast-card__icon" role="img" aria-label={condition?.description || 'Нет данных о погоде'} />
        )}

        <LocalTime timestamp={weather.timestamp} utcOffsetSeconds={utcOffsetSeconds} />
        <strong className="forecast-card__temperature">
          <Temperature celsius={weather.measurements.temperature} />
        </strong>

        <span className="forecast-card__detail">
          <span className="forecast-card__label">Влажность </span>
          <Humidity percent={weather.measurements.humidity} />
        </span>
        <span className="forecast-card__detail">
          <span className="forecast-card__label">Ветер </span>
          <Wind metersPerSecond={weather.wind.speed} />
        </span>
      </div>
    </Pixel>
  )
}

import { Pixel } from '@react-pixel-ui/react'
import type { CurrentWeather } from '../api/WeatherClient'
import { useDarkScheme } from '../hooks/useDarkScheme'
import { Digit } from './Digit'
import { weatherIcons } from './weatherIcons'
import './ForecastCard.css'

type ForecastCardProps = {
  weather: CurrentWeather
  utcOffsetSeconds: number
}

const formatTime = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

export function ForecastCard({ weather, utcOffsetSeconds }: ForecastCardProps) {
  const isDark = useDarkScheme()
  const condition = weather.conditions?.[0]
  const icon = condition && weatherIcons[`../assets/icons/weather/${condition.iconCode}.svg`]
  const instant = new Date(weather.timestamp * 1000)
  const localTime = formatTime.format((weather.timestamp + utcOffsetSeconds) * 1000)

  return (
    <Pixel key={isDark ? 'dark' : 'light'} size={2}>
      <div className="forecast-card">
        {icon ? (
          <img className="forecast-card__icon" src={icon} alt={condition?.description} />
        ) : (
          <span className="forecast-card__icon" role="img" aria-label={condition?.description || 'Нет данных о погоде'} />
        )}

        <time dateTime={instant.toISOString()}>{localTime}</time>
        <strong className="forecast-card__temperature">
          <Digit value={weather.measurements.temperature} /> °C
        </strong>

        <span className="forecast-card__detail">
          <span className="forecast-card__label">Влажность </span>
          <Digit value={weather.measurements.humidity} /> %
        </span>
        <span className="forecast-card__detail">
          <span className="forecast-card__label">Ветер </span>
          <Digit value={weather.wind.speed} /> м/с
        </span>
      </div>
    </Pixel>
  )
}

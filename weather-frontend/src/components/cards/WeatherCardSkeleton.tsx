import './WeatherCard.css'
import './WeatherCardSkeleton.css'

export function WeatherCardSkeleton() {
  return (
    <div className="weather-card-frame weather-card-skeleton" role="status">
      <span className="weather-card-skeleton__status">Загружаем погоду…</span>

      <div className="weather-card" aria-hidden="true">
        <div className="weather-card-skeleton__title" />

        <div className="weather-card__icon weather-card-skeleton__icon" />

        <div className="weather-card-skeleton__temperature" />

        <div className="weather-card__details">
          <div><span /><span /></div>
          <div><span /><span /></div>
          <div><span /><span /></div>
        </div>
      </div>
    </div>
  )
}

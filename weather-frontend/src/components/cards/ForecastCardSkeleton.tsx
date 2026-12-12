import './ForecastCard.css'

export function ForecastCardSkeleton() {
  return (
    <div className="forecast-card forecast-card--skeleton" aria-hidden="true">
      <span className="forecast-card__icon" />

      <span className="forecast-card__placeholder" />
      <span className="forecast-card__placeholder" />

      <span className="forecast-card__placeholder" />
      <span className="forecast-card__placeholder" />
    </div>
  )
}

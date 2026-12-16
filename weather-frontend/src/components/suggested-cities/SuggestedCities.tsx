import { Pixel } from '@react-pixel-ui/react'
import { Suspense, useEffect, useRef, type MouseEvent } from 'react'
import { Await, NavLink } from 'react-router'
import type { City } from '../../api'
import './SuggestedCities.css'

type SuggestedCitiesProps = {
  id: string
  cities?: Promise<readonly City[]>
  open: boolean
  onClose: () => void
  onCitySelect: (cityId: number) => void
}

const countryNames = new Intl.DisplayNames('ru', { type: 'region' })

export function SuggestedCities({ id, cities, open, onClose, onCitySelect }: SuggestedCitiesProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const titleId = `${id}-title`
  const loading = <p className="suggested-cities__message" role="status">Загрузка городов…</p>

  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true })
  }, [open])

  function handleCityClick(event: MouseEvent<HTMLAnchorElement>, cityId: number) {
    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      onClose()
      onCitySelect(cityId)
    }
  }

  return (
    <nav id={id} className="suggested-cities" aria-labelledby={titleId} inert={!open} data-open={open}>
      <div className="suggested-cities__header">
        <h2 id={titleId}>Предлагаемые города</h2>

        <Pixel size={2}>
          <button
            ref={closeRef}
            type="button"
            className="suggested-cities__close"
            aria-label="Закрыть список городов"
            onClick={onClose}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </Pixel>
      </div>

      <div className="suggested-cities__content">
        <Suspense fallback={loading}>
          {cities ? (
            <Await resolve={cities}>
              {(items: readonly City[]) => items.length > 0 ? (
                <ul className="suggested-cities__list">
                  {items.map(({ id: cityId, name, countryCode }) => (
                    <li key={cityId}>
                      <NavLink
                        className="suggested-cities__link"
                        to={`/${cityId}`}
                        end
                        onClick={event => handleCityClick(event, cityId)}
                      >
                        <Pixel size={2}>
                          <span className="suggested-cities__pin" aria-hidden="true">
                            <svg viewBox="0 0 16 16" shapeRendering="crispEdges">
                              <path d="M5 1h6v2h2v2h1v5h-2v2h-2v2H9v2H7v-2H6v-2H4v-2H2V5h1V3h2Zm1 4h4v4H6Z" fill="currentColor" fillRule="evenodd" />
                            </svg>
                          </span>
                        </Pixel>

                        <span className="suggested-cities__name">
                          <strong>{name}</strong>
                          <span>{countryNames.of(countryCode)}</span>
                        </span>

                        <svg className="suggested-cities__arrow" viewBox="0 0 16 16" aria-hidden="true">
                          <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="suggested-cities__message">Список городов пока пуст.</p>
              )}
            </Await>
          ) : loading}
        </Suspense>
      </div>
    </nav>
  )
}

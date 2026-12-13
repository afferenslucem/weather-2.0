import { Pixel } from '@react-pixel-ui/react'
import { NavLink } from 'react-router'
import type { City } from '../../api'
import './SuggestedCities.css'

type SuggestedCitiesProps = {
  cities: readonly Pick<City, 'id' | 'name'>[]
}

export function SuggestedCities({ cities }: SuggestedCitiesProps) {
  if (cities.length === 0) return null

  return (
    <nav className="suggested-cities" aria-label="Предложенные города">
      <ul className="suggested-cities__list">
        {cities.map(({ id, name }) => (
          <Pixel key={id} size={2}>
            <li className="suggested-cities__item">
              <NavLink className="suggested-cities__link" to={`/${id}`} end>
                {name}
              </NavLink>
            </li>
          </Pixel>
        ))}
      </ul>
    </nav>
  )
}

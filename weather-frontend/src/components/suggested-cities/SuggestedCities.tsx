import { Pixel } from '@react-pixel-ui/react'
import { NavLink } from 'react-router'
import type { City } from '../../api'
import './SuggestedCities.css'

const suggestedCities = [
  { id: 6915, name: 'Satka' },
  { id: 6943, name: 'Saint Petersburg' },
  { id: 8221, name: 'Moscow' },
  { id: 9532, name: 'Kazan' },
  { id: 30243, name: 'Yekaterinburg' },
  { id: 30872, name: 'Chelyabinsk' },
  { id: 30874, name: 'Chebarkul’' },
] satisfies Pick<City, 'id' | 'name'>[]

export function SuggestedCities() {
  return (
    <nav className="suggested-cities" aria-label="Предложенные города">
      <ul className="suggested-cities__list">
        {suggestedCities.map(({ id, name }) => (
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

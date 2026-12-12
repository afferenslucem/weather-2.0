import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Temperature } from './Temperature'

it('rounds a negative temperature and appends the Celsius unit', () => {
  expect(renderToStaticMarkup(<Temperature celsius={-12.47} />)).toBe('-12,5 °C')
})

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Pressure } from './Pressure'

it.each([[101_325, '760 мм рт. ст.'], [100_000, '750 мм рт. ст.']] as const)(
  'converts %i Pa and rounds to a whole millimeter of mercury', (pascals, expected) => {
    expect(renderToStaticMarkup(<Pressure pascals={pascals} />)).toBe(expected)
  },
)

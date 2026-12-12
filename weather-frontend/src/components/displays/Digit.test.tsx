import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Digit } from './Digit'

it('uses Russian grouping and rounds to one decimal by default', () => {
  expect(renderToStaticMarkup(<Digit value={1234.56} />)).toBe('1\u00a0234,6')
})

it.each([[12.6, 0, '13'], [1.256, 2, '1,26'], [1.2, 2, '1,2']] as const)(
  'formats %s with a maximum precision of %i', (value, precision, expected) => {
    expect(renderToStaticMarkup(<Digit value={value} precision={precision} />)).toBe(expected)
  },
)

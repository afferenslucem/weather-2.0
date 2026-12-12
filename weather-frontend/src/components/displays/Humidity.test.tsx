import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Humidity } from './Humidity'

it('rounds humidity and appends the percent sign', () => {
  expect(renderToStaticMarkup(<Humidity percent={78.24} />)).toBe('78,2 %')
})

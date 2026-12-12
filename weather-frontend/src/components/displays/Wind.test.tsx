import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Wind } from './Wind'

it('rounds wind speed and appends the speed unit', () => {
  expect(renderToStaticMarkup(<Wind metersPerSecond={3.86} />)).toBe('3,9 м/с')
})

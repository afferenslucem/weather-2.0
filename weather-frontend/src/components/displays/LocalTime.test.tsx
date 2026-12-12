import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { LocalTime } from './LocalTime'

const timestamp = Date.UTC(2026, 11, 12, 19, 5) / 1000

it.each([[18_000, '00:05'], [-12_600, '15:35']] as const)(
  'applies a UTC offset of %i seconds to the visible time', (utcOffsetSeconds, expected) => {
    const markup = renderToStaticMarkup(
      <LocalTime timestamp={timestamp} utcOffsetSeconds={utcOffsetSeconds} />,
    )

    expect(markup).toBe(`<time dateTime="2026-12-12T19:05:00.000Z">${expected}</time>`)
  },
)

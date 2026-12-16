import { createStaticHandler } from 'react-router'
import { expect, it } from 'vitest'
import { action, loader } from './home'

const url = 'https://weather.example/'
const { query, queryRoute } = createStaticHandler([{
  path: '/',
  children: [{ index: true, loader, action }],
}])

it.each(['', 'lastCityId=invalid'])('redirects to the default city with cookie "%s"', async cookie => {
  const response = await query(new Request(url, { headers: { Cookie: cookie } }))

  expect(response instanceof Response && response.headers.get('Location')).toBe('/8221')
})

it('redirects to the city saved by the most recent selection', async () => {
  let cookie = ''

  for (const cityId of ['30872', '109657']) {
    const selection = await queryRoute(new Request(`${url}?index`, {
      method: 'POST',
      headers: { Cookie: cookie },
      body: new URLSearchParams({ cityId }),
    }))

    expect(selection.status).toBe(303)
    expect(selection.headers.get('Location')).toBe(`/${cityId}`)
    const setCookie = selection.headers.get('Set-Cookie')
    expect(setCookie).toContain('Max-Age=')
    cookie = setCookie?.split(';')[0] ?? ''

    const home = await query(new Request(url, { headers: { Cookie: cookie } }))
    expect(home instanceof Response && home.headers.get('Location')).toBe(`/${cityId}`)
  }
})

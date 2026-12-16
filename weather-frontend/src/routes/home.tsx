import { createCookie, redirect, replace, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'
import { parseCityId } from '../cityId'

const defaultCityId = 8221
const lastCityCookie = createCookie('lastCityId', {
  httpOnly: true,
  maxAge: 365 * 24 * 60 * 60,
  path: '/',
  sameSite: 'lax',
})

export async function loader({ request }: LoaderFunctionArgs) {
  const savedCity = await lastCityCookie.parse(request.headers.get('Cookie'))
  const cityId = parseCityId(savedCity) ?? defaultCityId

  return replace(`/${cityId}`, { headers: { 'Cache-Control': 'no-store' } })
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const cityId = parseCityId(form.get('cityId'))
  if (cityId === undefined) throw new Response(null, { status: 400 })

  return redirect(`/${cityId}`, {
    status: 303,
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': await lastCityCookie.serialize(String(cityId)),
    },
  })
}

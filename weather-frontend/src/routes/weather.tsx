import { dehydrate, HydrationBoundary, type DehydratedState } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import type { LoaderFunctionArgs } from 'react-router'
import { browserWeather, createQueryClient, getQueryClient, weatherQueryOptions } from '../api'
import { backendWeather } from '../api/backend.server'
import { WeatherPage } from '../pages'
import type { Route } from './+types/weather'

export { WeatherPageError as ErrorBoundary, WeatherPageLoading as HydrateFallback } from '../pages'

function parseCityId(id = '') {
  const cityId = Number(id)

  if (!/^\d+$/.test(id) || cityId < 1 || cityId > 2_147_483_647) {
    throw new Response(null, { status: 400 })
  }

  return cityId
}

export async function loader({ params, request }: LoaderFunctionArgs) {
  const cityId = parseCityId(params.id)
  const queryClient = createQueryClient()
  try {
    await queryClient.fetchQuery(weatherQueryOptions(cityId, backendWeather.getWeather, request.signal))
    return { cityId, weatherState: dehydrate(queryClient) }
  } catch (error) {
    if (!isAxiosError(error) || request.signal.aborted) throw error

    throw new Response(null, { status: error.response?.status ?? 502 })
  }
}

export async function clientLoader({ params }: Route.ClientLoaderArgs): Promise<{ cityId: number; weatherState?: DehydratedState }> {
  const cityId = parseCityId(params.id)

  await getQueryClient().ensureQueryData({
    ...weatherQueryOptions(cityId, browserWeather.getWeather),
    revalidateIfStale: true,
  })
  return { cityId }
}

export default function WeatherRoute({ loaderData }: Route.ComponentProps) {
  const { cityId, weatherState } = loaderData

  return (
    <HydrationBoundary state={weatherState}>
      <WeatherPage cityId={cityId} />
    </HydrationBoundary>
  )
}

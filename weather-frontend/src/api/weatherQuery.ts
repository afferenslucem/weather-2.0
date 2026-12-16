import { QueryClient, queryOptions } from '@tanstack/react-query'
import type { WeatherResponse } from './WeatherClient'

type LoadWeather = (cityId: number, signal: AbortSignal) => Promise<WeatherResponse>

let browserQueryClient: QueryClient | undefined

export function createQueryClient() {
  return new QueryClient()
}

export function getQueryClient() {
  if (typeof window === 'undefined') return createQueryClient()

  return browserQueryClient ??= createQueryClient()
}

export function weatherQueryOptions(cityId: number, loadWeather: LoadWeather, requestSignal?: AbortSignal) {
  return queryOptions({
    queryKey: ['weather', cityId] as const,
    queryFn: ({ signal }) => loadWeather(cityId, requestSignal ? AbortSignal.any([signal, requestSignal]) : signal),
    staleTime: 60_000,
    gcTime: typeof window === 'undefined' ? Infinity : 300_000,
    refetchOnMount: false,
  })
}

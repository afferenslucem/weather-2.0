// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider, useLoaderData } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { browserWeather, createQueryClient, SearchClient, weatherQueryOptions, type City, type WeatherResponse } from '../../api'
import { WeatherPage, WeatherPageLoading } from '../../pages'
import { action as selectCity, loader as homeLoader } from '../../routes/home'
import { CityCombobox } from './CityCombobox'
import { CountryCombobox } from './CountryCombobox'

const moscow = { id: 1, name: 'Moscow', countryCode: 'RU' }
const kazan = { id: 2, name: 'Kazan', countryCode: 'RU' }
const madrid = { id: 3, name: 'Madrid', countryCode: 'ES' }
const cityInput = () => screen.getByRole<HTMLInputElement>('combobox', { name: 'Поиск города' })
const countryInput = () => screen.getByRole<HTMLInputElement>('combobox', { name: 'Страна' })
const search = () => vi.spyOn(SearchClient.prototype, 'searchCities')

function weatherFor(city: City): WeatherResponse {
  return {
    city,
    current: {
      timestamp: 0,
      conditions: [],
      measurements: { temperature: 0, humidity: 50, pressurePascals: 101_300 },
      wind: { speed: 0 },
      utcOffsetSeconds: 0,
    },
    forecast: { periods: [], locationTimes: { utcOffsetSeconds: 0 } },
  }
}

function createWeatherRouter(path: string, getCity: (id?: string) => City) {
  const queryClient = createQueryClient()

  function TestWeatherRoute() {
    const cityId = useLoaderData<number>()

    return (
      <QueryClientProvider client={queryClient}>
        <WeatherPage cityId={cityId} />
      </QueryClientProvider>
    )
  }

  return createMemoryRouter([{
    path: '/',
    children: [
      { index: true, action: selectCity, loader: homeLoader },
      {
        path: ':id',
        Component: TestWeatherRoute,
        HydrateFallback: WeatherPageLoading,
        loader: ({ params }) => {
          const city = getCity(params.id)
          queryClient.setQueryData(weatherQueryOptions(city.id, browserWeather.getWeather).queryKey, weatherFor(city))
          return city.id
        },
      },
    ],
  }], { initialEntries: [path] })
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('opens on click, filters countries and selects by mouse', () => {
  const onSelect = vi.fn()
  render(<CountryCombobox countryCode="RU" onSelect={onSelect} />)
  fireEvent.click(countryInput())
  expect(screen.getAllByRole('option')).toHaveLength(5)
  fireEvent.change(countryInput(), { target: { value: 'spA' } })
  fireEvent.click(screen.getByRole('option', { name: 'Spain' }))
  expect(onSelect).toHaveBeenCalledWith({ name: 'Spain', countryCode: 'ES' })
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('restores the selected label on Escape and supports arrow keys and Enter', () => {
  const onSelect = vi.fn()
  render(<CountryCombobox countryCode="RU" onSelect={onSelect} />)
  const input = countryInput()
  fireEvent.focus(input)
  fireEvent.change(input, { target: { value: 'Tur' } })
  fireEvent.keyDown(input, { key: 'Escape' })
  expect(input.value).toBe('Russia')
  expect(screen.queryByRole('listbox')).toBeNull()
  fireEvent.keyDown(input, { key: 'ArrowUp' })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onSelect).toHaveBeenCalledWith({ name: 'Czechia', countryCode: 'CZ' })
})

it('loads only on open, debounces edits and ignores an aborted response', async () => {
  vi.useFakeTimers()
  let resolveFirst!: (items: City[]) => void
  const client = search()
    .mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve }))
    .mockResolvedValue([moscow])
  const onSelect = vi.fn()
  render(<CityCombobox countryCode="RU" onSelect={onSelect} />)
  expect(client).not.toHaveBeenCalled()
  const input = cityInput()
  fireEvent.focus(input)
  expect(client).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('status').textContent).toBe('Загрузка…')
  for (const value of ['M', 'Mo', 'Mos']) fireEvent.change(input, { target: { value } })
  expect(client.mock.calls[0][1]?.aborted).toBe(true)
  await act(() => vi.advanceTimersByTimeAsync(249))
  expect(client).toHaveBeenCalledTimes(1)
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(client).toHaveBeenCalledTimes(2)
  expect(client.mock.calls[1][0]).toEqual({ name: 'Mos', countryCode: 'RU', pageSize: 100 })
  await act(async () => resolveFirst([kazan]))
  expect(screen.getByRole('option').textContent).toBe('Moscow')
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onSelect).toHaveBeenCalledWith(moscow)
})

it('keeps matching results while loading and expands them on deletion', async () => {
  vi.useFakeTimers()
  const oblast = { ...moscow, id: 4, name: 'Moscow Oblast' }
  search().mockResolvedValueOnce([moscow, kazan]).mockResolvedValueOnce([moscow, oblast])
    .mockResolvedValueOnce([moscow, kazan])
  render(<CityCombobox countryCode="RU" onSelect={vi.fn()} />)
  const input = cityInput()
  await act(async () => { fireEvent.focus(input) })
  fireEvent.change(input, { target: { value: 'Mos' } })
  expect(screen.getByRole('option').textContent).toBe('Moscow')
  await act(() => vi.advanceTimersByTimeAsync(250))
  expect(screen.getAllByRole('option')).toHaveLength(2)
  fireEvent.change(input, { target: { value: '' } })
  await act(() => vi.advanceTimersByTimeAsync(250))
  expect(screen.getByRole('option', { name: 'Kazan' })).toBeDefined()
})

it('reports errors and retries on reopen with an empty result', async () => {
  search().mockRejectedValueOnce(new Error()).mockResolvedValueOnce([])
  render(<CityCombobox countryCode="RU" onSelect={vi.fn()} />)
  fireEvent.focus(cityInput())
  expect(await screen.findByRole('alert')).toBeDefined()
  fireEvent.blur(cityInput())
  fireEvent.focus(cityInput())
  expect(await screen.findByText('Города не найдены')).toBeDefined()
})

it('fills both fields when the initial Prague forecast finishes loading', async () => {
  const prague = { id: 109657, name: 'Prague', countryCode: 'CZ' }
  const router = createWeatherRouter('/109657', () => prague)
  await act(async () => { render(<RouterProvider router={router} />) })
  expect(countryInput().value).toBe('Czechia')
  expect(cityInput().value).toBe('Prague')
  router.dispose()
})

it('clears the city on country change and restores both fields from route history', async () => {
  search().mockResolvedValue([madrid])
  const router = createWeatherRouter('/1', id => id === '1' ? moscow : madrid)
  render(<RouterProvider router={router} />)
  await screen.findByDisplayValue('Moscow')
  fireEvent.click(countryInput())
  fireEvent.click(screen.getByRole('option', { name: 'Spain' }))
  expect(cityInput().value).toBe('')
  fireEvent.click(cityInput())
  fireEvent.click(await screen.findByRole('option', { name: 'Madrid' }))
  await screen.findByDisplayValue('Madrid')
  await act(() => router.navigate(-1))
  expect(countryInput().value).toBe('Russia')
  expect(cityInput().value).toBe('Moscow')
  await act(() => router.navigate(1))
  expect(countryInput().value).toBe('Spain')
  expect(cityInput().value).toBe('Madrid')
  router.dispose()
})

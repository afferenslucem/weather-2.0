import { useEffect, useState } from 'react'
import { SearchClient, type City } from '../../api'
import { Combobox } from './Combobox'

const searchClient = new SearchClient()
const searchDelay = 250
const pageSize = 100

export type CityComboboxProps = {
  countryCode: string
  value?: City
  onSelect: (city: City) => void
}

export function CityCombobox({ countryCode, value, onSelect }: CityComboboxProps) {
  const [search, setSearch] = useState<{ name: string; immediate: boolean }>()
  const [cities, setCities] = useState<City[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  useEffect(() => {
    if (!search) return

    const controller = new AbortController()
    const { signal } = controller
    const { name, immediate } = search

    async function load() {
      try {
        const results = await searchClient.searchCities({ countryCode, name, pageSize }, signal)
        if (signal.aborted) return
        setCities(results)
        setStatus('idle')
      } catch {
        if (!signal.aborted) setStatus('error')
      }
    }

    const timer = immediate ? undefined : setTimeout(load, searchDelay)
    if (immediate) void load()

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [countryCode, search])

  function searchFor(text: string, immediate = false) {
    setStatus('loading')
    setSearch({ name: text.trim(), immediate })
  }

  return (
    <Combobox
      className="city-combobox"
      label="Поиск города"
      placeholder="Найти город"
      value={value}
      options={cities}
      getOptionKey={city => city.id}
      getOptionLabel={city => city.name}
      loading={status === 'loading'}
      error={status === 'error' ? 'Не удалось загрузить города' : undefined}
      emptyMessage="Города не найдены"
      onOpen={() => searchFor('', true)}
      onSearch={searchFor}
      onClose={() => {
        setSearch(undefined)
        setStatus('idle')
      }}
      onSelect={onSelect}
    />
  )
}

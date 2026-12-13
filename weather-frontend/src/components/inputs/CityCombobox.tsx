import { useEffect, useState } from 'react'
import { SearchClient, type City } from '../../api'
import { Combobox } from './Combobox'

const searchClient = new SearchClient()
const searchDelay = 250
const pageSize = 100

export type CityComboboxProps = {
  countryCode?: string
  value?: City
  onSelect: (city: City) => void
  invalid?: boolean
  describedBy?: string
  floatingPopup?: boolean
}

export function CityCombobox({ countryCode, value, onSelect, invalid, describedBy, floatingPopup }: CityComboboxProps) {
  const [search, setSearch] = useState<{ name: string; immediate: boolean }>()
  const [result, setResult] = useState<{ countryCode?: string; cities: City[] }>()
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
        setResult({ countryCode, cities: results })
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
      options={result?.countryCode === countryCode ? result?.cities ?? [] : []}
      getOptionKey={city => city.id}
      getOptionLabel={city => countryCode ? city.name : `${city.name} · ${city.countryCode}`}
      invalid={invalid}
      describedBy={describedBy}
      floatingPopup={floatingPopup}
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

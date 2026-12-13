import { Pixel } from '@react-pixel-ui/react'
import { useEffect, useId, useState } from 'react'
import { SearchClient, type City } from '../api'
import './CityCombobox.css'

const searchClient = new SearchClient()

export type CityComboboxProps = {
  countryCode: string
  onSelect: (city: City) => void
}

export function CityCombobox({ countryCode, onSelect }: CityComboboxProps) {
  const listId = useId()
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const [cities, setCities] = useState<City[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!focused) return

    const controller = new AbortController()
    
    const { signal } = controller

    searchClient.searchCities(countryCode, text, signal).then(
      results => {
        if (!signal.aborted) setCities(results)
      },
      () => {
        if (!signal.aborted) setFailed(true)
      },
    )

    return () => controller.abort()
  }, [countryCode, focused, text])

  function handleChange(value: string) {
    setText(value)
    setFailed(false)
    const city = cities.find(item => item.countryCode === countryCode && item.name === value)
    if (city) onSelect(city)
  }

  return (
    <div className="city-combobox">
      <Pixel size={2}>
        <input
          aria-label="Поиск города"
          placeholder="Найти город"
          autoComplete="off"
          maxLength={256}
          list={listId}
          value={text}
          onFocus={() => {
            setFocused(true)
            setFailed(false)
          }}
          onBlur={() => setFocused(false)}
          onChange={event => handleChange(event.target.value)}
        />
      </Pixel>

      <datalist id={listId}>
        {cities.map(city => <option key={city.id} value={city.name} />)}
      </datalist>

      {failed && <span role="alert">Не удалось загрузить города</span>}
    </div>
  )
}

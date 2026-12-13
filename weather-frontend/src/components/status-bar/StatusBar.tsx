import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { City } from '../../api'
import { CityCombobox, CountryCombobox, countries, type Country } from '../inputs'

export function StatusBar({ city }: { city?: City }) {
  const navigate = useNavigate()
  const [country, setCountry] = useState<Country>(() =>
    countries.find(item => item.countryCode === city?.countryCode) ?? countries[0],
  )

  return (
    <header className="app-layout__status-bar">
      <CountryCombobox countryCode={country.countryCode} onSelect={setCountry} />

      <CityCombobox
        key={country.countryCode}
        countryCode={country.countryCode}
        value={city?.countryCode === country.countryCode ? city : undefined}
        onSelect={item => navigate(`/${item.id}`)}
      />
    </header>
  )
}

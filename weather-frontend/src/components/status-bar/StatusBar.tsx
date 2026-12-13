import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { City } from '../../api'
import { CityCombobox, CountryCombobox, ThemeToggle, countries, type Country } from '../inputs'

export function StatusBar({ city }: { city?: City }) {
  const navigate = useNavigate()
  const [selectedCountry, setSelectedCountry] = useState<Country>()
  const country = selectedCountry
    ?? countries.find(item => item.countryCode === city?.countryCode)
    ?? countries[0]

  return (
    <header className="app-layout__status-bar">
      <div className="app-layout__location-inputs">
        <CountryCombobox countryCode={country.countryCode} onSelect={setSelectedCountry} />

        <CityCombobox
          key={country.countryCode}
          countryCode={country.countryCode}
          value={city?.countryCode === country.countryCode ? city : undefined}
          onSelect={item => navigate(`/${item.id}`)}
        />
      </div>
      <ThemeToggle />
    </header>
  )
}

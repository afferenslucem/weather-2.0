import { useState } from 'react'
import { Outlet, useLocation, useNavigate, useRouteLoaderData } from 'react-router'
import type { City } from './api'
import { CityCombobox, CountryCombobox, countries, type Country } from './components'
import type { weatherLoader } from './pages'
import './styles/layout.css'

function StatusBar({ city }: { city?: City }) {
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

function App() {
  const location = useLocation()
  const weather = useRouteLoaderData<typeof weatherLoader>('weather')

  return (
    <div className="app-layout">
      <StatusBar key={location.key} city={weather?.city} />

      <Outlet />
    </div>
  )
}

export default App

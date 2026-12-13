import { Outlet, useLocation, useRouteLoaderData } from 'react-router'
import { StatusBar, SuggestedCities } from './components'
import type { weatherLoader } from './pages'
import './styles/layout.css'

function App() {
  const location = useLocation()
  const weather = useRouteLoaderData<typeof weatherLoader>('weather')

  return (
    <div className="app-layout">
      <StatusBar key={location.key} city={weather?.city} />

      <Outlet />

      <SuggestedCities />
    </div>
  )
}

export default App

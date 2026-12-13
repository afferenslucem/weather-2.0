import { Outlet, useNavigate } from 'react-router'
import { CityCombobox } from './components'
import './styles/layout.css'

function App() {
  const navigate = useNavigate()

  return (
    <div className="app-layout">
      <header className="app-layout__status-bar">
        <CityCombobox countryCode="RU" onSelect={city => navigate(`/${city.id}`)} />
      </header>

      <Outlet />
    </div>
  )
}

export default App

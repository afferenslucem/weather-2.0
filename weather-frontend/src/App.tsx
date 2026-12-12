import { Outlet } from 'react-router'
import './styles/layout.css'

function App() {
  return (
    <div className="app-layout">
      <header className="app-layout__status-bar" />

      <Outlet />
    </div>
  )
}

export default App

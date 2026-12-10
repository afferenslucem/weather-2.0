import { Pixel } from '@react-pixel-ui/react'
import { useSyncExternalStore } from 'react'
import './App.css'

const darkScheme = window.matchMedia('(prefers-color-scheme: dark)')

function subscribeToColorScheme(onChange: () => void) {
  darkScheme.addEventListener('change', onChange)
  return () => darkScheme.removeEventListener('change', onChange)
}

function isDarkScheme() {
  return darkScheme.matches
}

function App() {
  const isDark = useSyncExternalStore(subscribeToColorScheme, isDarkScheme)
  return (
    <main className="weather-page">
      <div className="weather-card-frame">
        <Pixel key={isDark ? 'dark' : 'light'} size={2}>
          <article className="weather-card" aria-labelledby="weather-city">
            <header>
              <p className="weather-card__label">Пример прогноза</p>
              <h1 id="weather-city">Екатеринбург</h1>
            </header>

            <div className="weather-card__current">
              <p className="weather-card__temperature">−12 °C</p>
              <p>Переменная облачность</p>
            </div>

            <dl className="weather-card__details">
              <div>
                <dt>Ощущается</dt>
                <dd>−17 °C</dd>
              </div>
              <div>
                <dt>Ветер</dt>
                <dd>4 м/с</dd>
              </div>
            </dl>
          </article>
        </Pixel>
      </div>
    </main>
  )
}

export default App

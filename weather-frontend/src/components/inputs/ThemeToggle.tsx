import { Pixel } from '@react-pixel-ui/react'
import sun from '../../assets/icons/weather/01d.svg'
import moon from '../../assets/icons/weather/01n.svg'
import { toggleTheme, useDarkScheme } from '../../hooks'
import './ThemeToggle.css'

export function ThemeToggle() {
  const isDark = useDarkScheme()

  return (
    <Pixel size={6}>
      <button
        type="button"
        className="theme-toggle"
        role="switch"
        aria-label="Тёмная тема"
        aria-checked={isDark}
        onClick={toggleTheme}
      >
        <img className="theme-toggle__sun" src={sun} alt="" />
        <img className="theme-toggle__moon" src={moon} alt="" />
      </button>
    </Pixel>
  )
}

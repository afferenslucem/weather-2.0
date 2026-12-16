import { Pixel } from '@react-pixel-ui/react'
import { useState, type Ref } from 'react'
import { useNavigate } from 'react-router'
import type { City } from '../../api'
import { CityCombobox, CountryCombobox, ThemeToggle, countries, type Country } from '../inputs'

type StatusBarProps = {
  city?: City
  suggestionsId: string
  suggestionsOpen: boolean
  suggestionsTriggerRef: Ref<HTMLButtonElement>
  onToggleSuggestions: () => void
}

export function StatusBar({
  city,
  suggestionsId,
  suggestionsOpen,
  suggestionsTriggerRef,
  onToggleSuggestions,
}: StatusBarProps) {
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

      <div className="app-layout__actions">
        <Pixel size={2}>
          <button
            ref={suggestionsTriggerRef}
            type="button"
            className={suggestionsOpen
              ? 'app-layout__cities-toggle app-layout__cities-toggle--open'
              : 'app-layout__cities-toggle'}
            aria-label="Предлагаемые города"
            aria-expanded={suggestionsOpen}
            aria-controls={suggestionsId}
            onClick={onToggleSuggestions}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M5 3h6v2h2v2h2v6h-2v3h-2v3H9v3H7v-3H5v-3H3v-3H1V7h2V5h2V3Zm1 4h4v2h2v4h-2v2H6v-2H4V9h2V7ZM17 6h6v2h-6zm0 5h6v2h-6zm-2 5h8v2h-8z"
              />
            </svg>
          </button>
        </Pixel>

        <ThemeToggle />
      </div>
    </header>
  )
}

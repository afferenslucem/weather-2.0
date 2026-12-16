import { Pixel } from '@react-pixel-ui/react'
import type { Ref } from 'react'
import './SuggestedCitiesToggle.css'

type SuggestedCitiesToggleProps = {
  ref: Ref<HTMLButtonElement>
  panelId: string
  open: boolean
  onToggle: () => void
}

export function SuggestedCitiesToggle({ ref, panelId, open, onToggle }: SuggestedCitiesToggleProps) {
  return (
    <Pixel size={2}>
      <button
        ref={ref}
        type="button"
        className={open ? 'suggested-cities-toggle suggested-cities-toggle--open' : 'suggested-cities-toggle'}
        aria-label="Предлагаемые города"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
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
  )
}

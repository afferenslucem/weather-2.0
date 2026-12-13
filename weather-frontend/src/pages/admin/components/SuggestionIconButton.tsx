import { Pixel } from '@react-pixel-ui/react'
import type { ComponentPropsWithRef } from 'react'
import './SuggestionIconButton.css'

type Props = Omit<ComponentPropsWithRef<'button'>, 'children' | 'className' | 'title'> & {
  icon: 'add' | 'edit' | 'delete' | 'up' | 'down' | 'cancel' | 'save'
  label: string
  tone?: 'primary' | 'secondary' | 'danger' | 'delete'
}

export function SuggestionIconButton({ icon, label, tone = 'secondary', type = 'button', ...props }: Props) {
  return (
    <Pixel size={2}>
      <button
        {...props}
        type={type}
        className={`suggestion-button suggestion-button--icon suggestion-button--${tone}`}
        aria-label={label}
        title={label}
      >
        <span className={`suggestion-action-icon suggestion-action-icon--${icon}`} aria-hidden="true" />
      </button>
    </Pixel>
  )
}

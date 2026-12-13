import { Pixel } from '@react-pixel-ui/react'
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import './SuggestionModal.css'

type Props = {
  title: string
  description?: string
  pending: boolean
  onCancel: () => void
  onComplete?: () => void
  children: ReactNode
}

export function SuggestionModal({ title, description, pending, onCancel, onComplete, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    if (onComplete) {
      dialog.current?.close()
      onComplete()
    }
  }, [onComplete])

  return (
    <Pixel size={2}>
      <dialog
        ref={dialog}
        className="suggestion-dialog"
        role={description ? 'alertdialog' : undefined}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        onCancel={event => {
          event.preventDefault()
          if (!pending) onCancel()
        }}
      >
        <h2 id={titleId}>{title}</h2>
        {description && <p id={descriptionId}>{description}</p>}

        {children}
      </dialog>
    </Pixel>
  )
}

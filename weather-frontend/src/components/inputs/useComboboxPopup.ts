import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

export function useComboboxPopup(input: RefObject<HTMLInputElement | null>, open: boolean, floatingPopup?: boolean) {
  const popup = useRef<HTMLDivElement>(null)
  const [above, setAbove] = useState(false)

  useLayoutEffect(() => {
    if (!open) return
    const overlay = floatingPopup ? popup.current : null
    const viewport = window.visualViewport

    function position() {
      const rect = input.current?.getBoundingClientRect()
      if (!rect) return

      const viewportTop = overlay ? viewport?.offsetTop ?? 0 : 0
      const viewportHeight = overlay ? viewport?.height ?? window.innerHeight : window.innerHeight
      const spaceAbove = rect.top - viewportTop
      const spaceBelow = viewportTop + viewportHeight - rect.bottom
      const opensAbove = spaceAbove > spaceBelow
      setAbove(opensAbove)

      if (overlay) {
        overlay.style.setProperty('--combobox-popup-edge', `${opensAbove ? rect.top : rect.bottom}px`)
        overlay.style.setProperty('--combobox-popup-left', `${rect.left}px`)
        overlay.style.setProperty('--combobox-popup-width', `${rect.width}px`)
        overlay.style.setProperty('--combobox-popup-space', `${Math.max(spaceAbove, spaceBelow, 0)}px`)
      }
    }

    position()
    overlay?.showPopover?.()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    if (overlay) {
      viewport?.addEventListener('resize', position)
      viewport?.addEventListener('scroll', position)
    }

    return () => {
      if (overlay) {
        if (overlay.isConnected) overlay.hidePopover?.()
        viewport?.removeEventListener('resize', position)
        viewport?.removeEventListener('scroll', position)
      }
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [floatingPopup, input, open])

  return { popup, above }
}

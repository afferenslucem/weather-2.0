import { Pixel } from '@react-pixel-ui/react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useComboboxPopup } from './useComboboxPopup'
import './Combobox.css'

export type ComboboxProps<T> = {
  label: string
  placeholder: string
  value?: T
  options: readonly T[]
  getOptionKey: (item: T) => string | number
  getOptionLabel: (item: T) => string
  onSelect: (item: T) => void
  onOpen?: () => void
  onClose?: () => void
  onSearch?: (text: string) => void
  loading?: boolean
  error?: string
  emptyMessage?: string
  className?: string
  invalid?: boolean
  describedBy?: string
  onClear?: () => void
  floatingPopup?: boolean
}

export function Combobox<T>({
  label, placeholder, value, options, getOptionKey, getOptionLabel, onSelect,
  onOpen, onClose, onSearch, loading, error, emptyMessage = 'Ничего не найдено', className = '',
  invalid, describedBy, onClear, floatingPopup,
}: ComboboxProps<T>) {
  const listId = useId()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const { popup, above } = useComboboxPopup(input, open, floatingPopup)
  const [draft, setDraft] = useState<string>()
  const [activeKey, setActiveKey] = useState<string | number>()
  const selectedLabel = value === undefined ? '' : getOptionLabel(value)
  const filter = draft?.trim().toLowerCase() ?? ''
  const visible = filter
    ? options.filter(item => getOptionLabel(item).toLowerCase().includes(filter))
    : options
  const index = visible.findIndex(item => getOptionKey(item) === activeKey)
  const active = visible[index]

  function show() {
    if (open) return
    setOpen(true)
    input.current?.select()
    onOpen?.()
  }

  function close() {
    if (!open) return
    setOpen(false)
    setDraft(undefined)
    setActiveKey(undefined)
    onClose?.()
  }

  function choose(item: T) {
    close()
    onSelect(item)
  }

  function edit(text: string) {
    setOpen(true)
    setDraft(text)
    setActiveKey(undefined)
    if (list.current) list.current.scrollTop = 0
    onSearch?.(text)
  }

  function finishEditing() {
    if (value !== undefined && draft?.trim() === '') onClear?.()
    close()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Escape' && open) {
      event.preventDefault()
      close()
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      const match = active ?? visible.find(item => getOptionLabel(item).toLowerCase() === filter)
      if (match !== undefined) {
        choose(match)
      } else if (onClear && draft?.trim() === '') {
        finishEditing()
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      show()
      if (!visible.length) return

      const step = event.key === 'ArrowDown' ? 1 : -1
      const start = index < 0 && step < 0 ? 0 : index
      const next = (start + step + visible.length) % visible.length
      setActiveKey(getOptionKey(visible[next]))
      list.current?.children[next]?.scrollIntoView?.({ block: 'nearest' })
    }
  }

  return (
    <div className={`combobox ${className}`}>
      <Pixel size={2}>
        <input
          ref={input}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && index >= 0 ? `${listId}-${index}` : undefined}
          aria-autocomplete="list"
          aria-invalid={invalid}
          aria-describedby={describedBy}
          placeholder={placeholder}
          autoComplete="off"
          maxLength={256}
          value={draft ?? selectedLabel}
          onFocus={show}
          onClick={show}
          onBlur={finishEditing}
          onKeyDown={handleKeyDown}
          onChange={event => edit(event.target.value)}
        />
      </Pixel>

      {open && (
        <div
          ref={popup}
          className={`combobox__popup${above ? ' above' : ''}`}
          popover={floatingPopup ? 'manual' : undefined}
          onMouseDown={event => event.preventDefault()}
        >
          <Pixel size={2}>
            <div className="combobox__panel">
              <ul ref={list} id={listId} role="listbox" aria-label={label} aria-busy={loading}>
                {visible.map((item, i) => (
                  <li
                    key={getOptionKey(item)}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={value !== undefined && getOptionKey(item) === getOptionKey(value)}
                    className={index === i ? 'active' : undefined}
                    onPointerMove={event => {
                      if (event.pointerType === 'mouse') setActiveKey(getOptionKey(item))
                    }}
                    onClick={() => choose(item)}
                  >
                    {getOptionLabel(item)}
                  </li>
                ))}
              </ul>

              {error && <div role="alert">{error}</div>}
              {loading && <div role="status">Загрузка…</div>}
              {!error && !loading && !visible.length && <div role="status">{emptyMessage}</div>}
            </div>
          </Pixel>
        </div>
      )}
    </div>
  )
}

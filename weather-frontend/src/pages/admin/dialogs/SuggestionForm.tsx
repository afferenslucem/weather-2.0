import { Pixel } from '@react-pixel-ui/react'
import { useId, useState, type FormEvent } from 'react'
import { useFetcher } from 'react-router'
import type { City, Suggestion } from '../../../api'
import { CityCombobox, CountryCombobox } from '../../../components'
import type { adminPanelAction } from '../adminPanelRoute'
import { SuggestionIconButton } from '../components/SuggestionIconButton'
import { SuggestionModal } from './SuggestionModal'
import { validateSuggestionForm, type SuggestionFormErrors } from './validateSuggestionForm'

type Props = {
  title: string
  confirmLabel: string
  initialOrder: number
  initialCity?: City
  id?: number
  suggestions: Suggestion[]
  onCancel: () => void
  onSaved: () => void
}

export type SuggestionEditorProps = Pick<Props, 'suggestions' | 'onCancel' | 'onSaved'>

export function SuggestionForm({ title, confirmLabel, initialOrder, initialCity, id, suggestions, onCancel, onSaved }: Props) {
  const orderErrorId = useId()
  const cityErrorId = useId()
  const fetcher = useFetcher<typeof adminPanelAction>()
  const [order, setOrder] = useState(String(initialOrder))
  const [city, setCity] = useState(initialCity)
  const [countryCode, setCountryCode] = useState(city?.countryCode)
  const [fieldErrors, setFieldErrors] = useState<SuggestionFormErrors>({})
  const pending = fetcher.state !== 'idle'
  const error = !pending && fetcher.data?.ok === false ? fetcher.data : undefined
  const orderError = fieldErrors.order ?? (error?.field === 'order' ? error.message : undefined)
  const errors = validateSuggestionForm(order, city?.id, suggestions, id)
  const cityError = (city ? errors.city : undefined)
    ?? fieldErrors.city
    ?? (error?.field === 'city' ? error.message : undefined)
  const saved = !pending && fetcher.data?.ok === true

  function validate(event: FormEvent<HTMLFormElement>) {
    if (pending) {
      event.preventDefault()
      return
    }

    if (errors.order || errors.city) {
      event.preventDefault()
      setFieldErrors(errors)
      const field = errors.order
        ? event.currentTarget.elements.namedItem('order')
        : event.currentTarget.querySelector('.city-combobox input')
      if (field instanceof HTMLElement) field.focus()
    }
  }

  function clearError(field: 'city' | 'order') {
    setFieldErrors(previous => ({ ...previous, [field]: undefined }))
    if (error?.field === field) fetcher.reset()
  }

  function changeCountry(nextCountryCode?: string) {
    if (nextCountryCode === countryCode) return

    setCountryCode(nextCountryCode)
    setCity(undefined)
    clearError('city')
  }

  return (
    <SuggestionModal title={title} pending={pending} onCancel={onCancel} onComplete={saved ? onSaved : undefined}>
      <fetcher.Form method="post" noValidate onSubmit={validate} aria-busy={pending}>
        <input type="hidden" name="intent" value={id === undefined ? 'add' : 'edit'} />
        {id !== undefined && <input type="hidden" name="id" value={id} />}

        <fieldset disabled={pending}>
          <label>
            Номер в ленте
            <Pixel size={2}>
              <input
                type="number"
                name="order"
                required
                step="any"
                value={order}
                aria-invalid={Boolean(orderError)}
                aria-describedby={orderError ? orderErrorId : undefined}
                onChange={event => {
                  setOrder(event.target.value)
                  clearError('order')
                }}
              />
            </Pixel>
          </label>
          {orderError && <p id={orderErrorId} role="alert">{orderError}</p>}

          <div className="suggestion-dialog__city">
            <div className="suggestion-dialog__city-search">
              <span aria-hidden="true">Код страны</span>
              <CountryCombobox
                countryCode={countryCode}
                floatingPopup
                onSelect={country => changeCountry(country.countryCode)}
                onClear={changeCountry}
              />
            </div>

            <div className="suggestion-dialog__city-search">
              <span aria-hidden="true">Город</span>
              <CityCombobox
                countryCode={countryCode}
                floatingPopup
                value={city}
                invalid={Boolean(cityError)}
                describedBy={cityError ? cityErrorId : undefined}
                onSelect={selected => {
                  setCity(selected)
                  setCountryCode(selected.countryCode)
                  clearError('city')
                }}
              />
            </div>
          </div>
          <input type="hidden" name="cityId" value={city?.id ?? ''} />
          {cityError && <p id={cityErrorId} role="alert">{cityError}</p>}
        </fieldset>

        {error && !error.field && <p role="alert">{error.message}</p>}

        <div className="suggestion-actions">
          <SuggestionIconButton icon="cancel" label="Отмена" disabled={pending} onClick={onCancel} />
          <SuggestionIconButton
            type="submit"
            icon="save"
            tone="primary"
            label={pending ? 'Сохранение…' : confirmLabel}
            disabled={pending}
          />
        </div>
      </fetcher.Form>
    </SuggestionModal>
  )
}

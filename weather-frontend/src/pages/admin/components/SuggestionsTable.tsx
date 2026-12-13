import type { Suggestion } from '../../../api'
import { Digit } from '../../../components'
import { SuggestionIconButton } from './SuggestionIconButton'

type Props = {
  suggestions: readonly Suggestion[]
  disabled: boolean
  onMove: (fromIndex: number, toIndex: number) => void
  onEdit: (suggestion: Suggestion) => void
  onDelete: (suggestion: Suggestion) => void
}

export function SuggestionsTable({ suggestions, disabled, onMove, onEdit, onDelete }: Props) {
  if (suggestions.length === 0) {
    return <p className="saved-suggestions__empty">Сохранённых городов пока нет.</p>
  }

  return (
    <div className="saved-suggestions__scroll" role="region" aria-label="Список сохранённых городов" tabIndex={0}>
      <table className="saved-suggestions__table" role="table" aria-label="Сохранённые города">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Номер</th>
            <th role="columnheader" scope="col">Код страны</th>
            <th role="columnheader" scope="col">Город</th>
            <th role="columnheader" scope="col" className="saved-suggestions__action-cell">Действия</th>
          </tr>
        </thead>

        <tbody role="rowgroup">
          {suggestions.map((suggestion, index) => (
            <tr key={suggestion.id} role="row">
              <td role="cell">
                <span className="saved-suggestions__mobile-label" aria-hidden="true">Номер</span>
                {suggestion.order < 1e-100 ? suggestion.order : <Digit value={suggestion.order} precision={100} />}
              </td>
              <td role="cell">
                <span className="saved-suggestions__mobile-label" aria-hidden="true">Код страны</span>
                {suggestion.city.countryCode}
              </td>
              <td role="cell">
                <span className="saved-suggestions__mobile-label" aria-hidden="true">Город</span>
                <strong>{suggestion.city.name}</strong>
              </td>
              <td role="cell" className="saved-suggestions__action-cell">
                <div className="suggestion-actions">
                  <SuggestionIconButton
                    icon="up"
                    label={`Переместить город «${suggestion.city.name}» вверх`}
                    disabled={disabled || index === 0}
                    onClick={() => onMove(index, index - 1)}
                  />
                  <SuggestionIconButton
                    icon="down"
                    label={`Переместить город «${suggestion.city.name}» вниз`}
                    disabled={disabled || index === suggestions.length - 1}
                    onClick={() => onMove(index, index + 1)}
                  />
                  <SuggestionIconButton
                    icon="edit"
                    label={`Изменить город «${suggestion.city.name}»`}
                    disabled={disabled}
                    onClick={() => onEdit(suggestion)}
                  />
                  <SuggestionIconButton
                    icon="delete"
                    tone="danger"
                    label={`Удалить город «${suggestion.city.name}» из сохранённых`}
                    disabled={disabled}
                    onClick={() => onDelete(suggestion)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

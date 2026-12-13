import type { Suggestion } from '../../../api'

export type SuggestionFormErrors = { order?: string; city?: string }

export function validateSuggestionForm(
  order: string,
  cityId: number | undefined,
  suggestions: readonly Pick<Suggestion, 'id' | 'cityId'>[],
  editingId?: number,
): SuggestionFormErrors {
  const errors: SuggestionFormErrors = {}
  const position = Number(order)

  if (!Number.isFinite(position) || position <= 0) {
    errors.order = 'Введите номер больше нуля.'
  }

  if (cityId === undefined) {
    errors.city = 'Выберите город из списка.'
  } else if (suggestions.some(suggestion => suggestion.id !== editingId && suggestion.cityId === cityId)) {
    errors.city = 'Этот город уже есть в сохранённых.'
  }

  return errors
}

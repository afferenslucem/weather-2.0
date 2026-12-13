import type { Suggestion } from '../../../api'
import { SuggestionForm, type SuggestionEditorProps } from './SuggestionForm'

type Props = SuggestionEditorProps & { suggestion: Suggestion }

export function EditSuggestionDialog({ suggestion, ...props }: Props) {
  return (
    <SuggestionForm
      {...props}
      title="Изменить сохранённый город"
      confirmLabel="Сохранить"
      id={suggestion.id}
      initialOrder={suggestion.order}
      initialCity={suggestion.city}
    />
  )
}

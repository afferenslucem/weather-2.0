import { SuggestionForm, type SuggestionEditorProps } from './SuggestionForm'

type Props = SuggestionEditorProps & { order: number }

export function AddSuggestionDialog({ order, ...props }: Props) {
  return (
    <SuggestionForm
      {...props}
      title="Добавить сохранённый город"
      confirmLabel="Добавить"
      initialOrder={order}
    />
  )
}

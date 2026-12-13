import { useFetcher } from 'react-router'
import type { Suggestion } from '../../../api'
import type { adminPanelAction } from '../adminPanelRoute'
import { SuggestionIconButton } from '../components/SuggestionIconButton'
import { SuggestionModal } from './SuggestionModal'

type Props = {
  suggestion: Suggestion
  onCancel: () => void
  onDeleted: () => void
}

export function DeleteSuggestionDialog({ suggestion, onCancel, onDeleted }: Props) {
  const fetcher = useFetcher<typeof adminPanelAction>()
  const pending = fetcher.state !== 'idle'
  const result = pending ? undefined : fetcher.data

  return (
    <SuggestionModal
      title="Удалить сохранённый город?"
      description={`Убрать город «${suggestion.city.name}» из сохранённых?`}
      pending={pending}
      onCancel={onCancel}
      onComplete={result?.ok === true ? onDeleted : undefined}
    >
      <fetcher.Form method="post" aria-busy={pending}>
        <input type="hidden" name="intent" value="delete" />
        <input type="hidden" name="id" value={suggestion.id} />

        {result?.ok === false && <p role="alert">{result.message}</p>}

        <div className="suggestion-actions">
          <SuggestionIconButton icon="cancel" label="Отмена" disabled={pending} onClick={onCancel} />
          <SuggestionIconButton
            type="submit"
            icon="delete"
            tone="delete"
            label={pending ? 'Удаление…' : 'Удалить'}
            disabled={pending}
          />
        </div>
      </fetcher.Form>
    </SuggestionModal>
  )
}

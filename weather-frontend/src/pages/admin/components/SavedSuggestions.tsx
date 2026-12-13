import { useRef, useState } from 'react'
import { useFetcher } from 'react-router'
import type { Suggestion } from '../../../api'
import { AddSuggestionDialog, DeleteSuggestionDialog, EditSuggestionDialog } from '../dialogs'
import { SuggestionIconButton } from './SuggestionIconButton'
import { SuggestionsTable } from './SuggestionsTable'
import type { adminPanelAction } from '../adminPanelRoute'
import './SavedSuggestions.css'

type OpenDialog =
  | { kind: 'add'; order: number }
  | { kind: 'edit' | 'delete'; suggestion: Suggestion }

export function SavedSuggestions({ suggestions }: { suggestions: Suggestion[] }) {
  const [dialog, setDialog] = useState<OpenDialog>()
  const [announcement, setAnnouncement] = useState('')
  const addButton = useRef<HTMLButtonElement>(null)
  const swap = useFetcher<typeof adminPanelAction>()
  const swapping = swap.state !== 'idle'
  const swapResult = swapping ? undefined : swap.data

  function openDialog(mode: OpenDialog) {
    if (swapResult) swap.reset()
    setAnnouncement('')
    setDialog(mode)
  }

  function move(fromIndex: number, toIndex: number) {
    const from = suggestions[fromIndex]
    const to = suggestions[toIndex]
    if (swapping || !from || !to) return

    setAnnouncement('')
    void swap.submit(
      { intent: 'swap', fromIndex, toIndex, fromId: from.id, toId: to.id },
      { method: 'post' },
    )
  }

  function closeDialog() {
    setDialog(undefined)
  }

  function announceSuccess(message: string) {
    closeDialog()
    setAnnouncement(message)
  }

  return (
    <div className="saved-suggestions">
      <SuggestionsTable
        suggestions={suggestions}
        disabled={swapping}
        onMove={move}
        onEdit={suggestion => openDialog({ kind: 'edit', suggestion })}
        onDelete={suggestion => openDialog({ kind: 'delete', suggestion })}
      />

      <footer className="saved-suggestions__footer">
        <SuggestionIconButton
          ref={addButton}
          icon="add"
          tone="primary"
          label="Добавить сохранённый город"
          disabled={swapping}
          onClick={() => openDialog({ kind: 'add', order: nextOrder(suggestions) })}
        />
        <span role="status">{swapResult?.ok ? 'Порядок обновлён.' : announcement}</span>
        {swapResult?.ok === false && <span role="alert">{swapResult.message}</span>}
      </footer>

      {dialog?.kind === 'add' && (
        <AddSuggestionDialog
          order={dialog.order}
          suggestions={suggestions}
          onCancel={closeDialog}
          onSaved={() => announceSuccess('Город добавлен.')}
        />
      )}
      {dialog?.kind === 'edit' && (
        <EditSuggestionDialog
          suggestion={dialog.suggestion}
          suggestions={suggestions}
          onCancel={closeDialog}
          onSaved={() => announceSuccess('Изменения сохранены.')}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteSuggestionDialog
          suggestion={dialog.suggestion}
          onCancel={closeDialog}
          onDeleted={() => {
            announceSuccess('Город удалён из сохранённых.')
            addButton.current?.focus()
          }}
        />
      )}
    </div>
  )
}

function nextOrder(suggestions: Suggestion[]) {
  const lastOrder = suggestions.at(-1)?.order ?? 0
  const next = Math.floor(lastOrder) + 1
  return Number.isSafeInteger(next) ? next : lastOrder
}

import { useLoaderData } from 'react-router'
import { Page } from '../../layout'
import { SavedSuggestions } from './components'
import type { adminPanelLoader } from './adminPanelRoute'

export function AdminPanel() {
  const { suggestions } = useLoaderData<typeof adminPanelLoader>()

  return (
    <Page className="admin-dashboard-page">
      <SavedSuggestions suggestions={suggestions} />
    </Page>
  )
}

export function AdminPanelError() {
  return (
    <Page>
      <p role="alert">Не удалось загрузить панель. Обновите страницу, чтобы повторить попытку.</p>
    </Page>
  )
}

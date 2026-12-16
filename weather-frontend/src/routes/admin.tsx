import { Page } from '../layout'
import { AdminPanel, AdminPanelError } from '../pages/admin/AdminPanel'
import { adminPanelAction, adminPanelLoader } from '../pages/admin/adminPanelRoute'

export const clientLoader = adminPanelLoader
export const clientAction = adminPanelAction
export { AdminPanel as default, AdminPanelError as ErrorBoundary }

export function HydrateFallback() {
  return <Page><p role="status">Загрузка…</p></Page>
}

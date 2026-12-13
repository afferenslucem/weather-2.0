import { AdminLoginPage, adminLoginAction } from './AdminLoginPage'
import { AdminPanel, AdminPanelError } from './AdminPanel'
import { adminPanelAction, adminPanelLoader } from './adminPanelRoute'

export const adminPanelRoute = {
  Component: AdminPanel,
  loader: adminPanelLoader,
  action: adminPanelAction,
  ErrorBoundary: AdminPanelError,
}

export const adminLoginRoute = {
  Component: AdminLoginPage,
  action: adminLoginAction,
}

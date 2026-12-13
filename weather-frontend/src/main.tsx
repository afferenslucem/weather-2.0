import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, replace } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import App from './App.tsx'
import { Page } from './layout'
import {
  WeatherPage,
  WeatherPageError,
  WeatherPageLoading,
  weatherLoader,
  weatherSuggestionsLoader,
  weatherSuggestionsRouteId,
} from './pages'

const chelyabinskId = 30872
const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      {
        index: true,
        loader: () => replace(`/${chelyabinskId}`),
        HydrateFallback: WeatherPageLoading,
      },
      {
        path: 'admin',
        hydrateFallbackElement: <Page><p role="status">Загрузка…</p></Page>,
        children: [
          {
            index: true,
            lazy: async () => (await import('./pages/admin')).adminPanelRoute,
          },
          {
            path: 'login',
            lazy: async () => (await import('./pages/admin')).adminLoginRoute,
          },
        ],
      },
      {
        id: weatherSuggestionsRouteId,
        loader: weatherSuggestionsLoader,
        children: [
          {
            path: ':id',
            loader: weatherLoader,
            Component: WeatherPage,
            HydrateFallback: WeatherPageLoading,
            ErrorBoundary: WeatherPageError,
          },
        ],
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

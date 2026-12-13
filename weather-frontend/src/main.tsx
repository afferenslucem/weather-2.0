import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, replace } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import App from './App.tsx'
import {
  WeatherPage,
  WeatherPageError,
  WeatherPageLoading,
  weatherLoader,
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
        path: ':id',
        id: 'weather',
        loader: weatherLoader,
        Component: WeatherPage,
        HydrateFallback: WeatherPageLoading,
        ErrorBoundary: WeatherPageError,
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

import { QueryClientProvider } from '@tanstack/react-query'
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router'
import { getQueryClient } from './api'
import App from './App'
import favicon from './assets/icons/weather/02d.svg'
import './index.css'

export default function Root() {
  return (
    <html lang="ru">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Погода</title>
        <link rel="icon" href={favicon} type="image/svg+xml" />
        <Meta />
        <Links />
      </head>
      <body>
        <QueryClientProvider client={getQueryClient()}>
          <App />
        </QueryClientProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

import { index, layout, route, type RouteConfig } from '@react-router/dev/routes'
import { weatherSuggestionsRouteId } from './routeIds'

export default [
  index('routes/home.tsx'),
  route('admin', 'routes/admin.tsx'),
  route('admin/login', 'routes/admin-login.tsx'),
  route('auth/*', 'routes/backend.ts', { id: 'auth-api' }),
  route('cities/*', 'routes/backend.ts', { id: 'cities-api' }),
  route('suggestions/*', 'routes/backend.ts', { id: 'suggestions-api' }),
  route('weather/*', 'routes/backend.ts', { id: 'weather-api' }),
  layout('routes/weather-suggestions.tsx', { id: weatherSuggestionsRouteId }, [
    route(':id', 'routes/weather.tsx'),
  ]),
] satisfies RouteConfig

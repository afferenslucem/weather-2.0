import { Outlet, type LoaderFunctionArgs, type ShouldRevalidateFunction } from 'react-router'
import { backendSuggestions } from '../api/backend.server'

export function loader({ request }: LoaderFunctionArgs) {
  const cities = backendSuggestions.list(request.signal)
    .then(suggestions => suggestions.map(({ city }) => city))
    .catch(() => [])

  return { cities }
}

export const shouldRevalidate: ShouldRevalidateFunction = ({ currentParams, nextParams, defaultShouldRevalidate }) =>
  currentParams.id !== nextParams.id ? false : defaultShouldRevalidate

export default Outlet

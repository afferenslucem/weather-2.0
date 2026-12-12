import { useSyncExternalStore } from 'react'

const darkScheme = window.matchMedia('(prefers-color-scheme: dark)')

function subscribeToColorScheme(onChange: () => void) {
  darkScheme.addEventListener('change', onChange)
  return () => darkScheme.removeEventListener('change', onChange)
}

function isDarkScheme() {
  return darkScheme.matches
}

export function useDarkScheme() {
  return useSyncExternalStore(subscribeToColorScheme, isDarkScheme)
}

import { useSyncExternalStore } from 'react'

const darkScheme = window.matchMedia?.('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
let preference: string | null = null

try {
  preference = localStorage.getItem('theme')
} catch {
  // Storage may be disabled.
}

function isDarkScheme() {
  return preference === null ? !!darkScheme?.matches : preference === 'dark'
}

function applyTheme() {
  document.documentElement.dataset.theme = isDarkScheme() ? 'dark' : 'light'
  listeners.forEach(listener => listener())
}

applyTheme()

function subscribeToColorScheme(onChange: () => void) {
  listeners.add(onChange)
  darkScheme?.addEventListener('change', applyTheme)
  return () => {
    listeners.delete(onChange)
    if (!listeners.size) darkScheme?.removeEventListener('change', applyTheme)
  }
}

export function toggleTheme() {
  preference = isDarkScheme() ? 'light' : 'dark'
  applyTheme()
  try {
    localStorage.setItem('theme', preference)
  } catch {
    // Keep the selection in memory when storage is disabled.
  }
}

export function useDarkScheme() {
  return useSyncExternalStore(subscribeToColorScheme, isDarkScheme)
}

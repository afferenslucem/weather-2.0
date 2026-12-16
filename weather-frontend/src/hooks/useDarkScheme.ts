import { useSyncExternalStore } from 'react'

const darkScheme = typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
let preference: string | null = null

function isDarkScheme() {
  return preference === null ? !!darkScheme?.matches : preference === 'dark'
}

function applyTheme() {
  document.documentElement.dataset.theme = isDarkScheme() ? 'dark' : 'light'
  listeners.forEach(listener => listener())
}

function subscribeToColorScheme(onChange: () => void) {
  if (listeners.size === 0) {
    try {
      preference = localStorage.getItem('theme') ?? preference
    } catch {
      // Storage may be disabled.
    }
    darkScheme?.addEventListener('change', applyTheme)
    applyTheme()
  }
  listeners.add(onChange)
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
  return useSyncExternalStore(subscribeToColorScheme, isDarkScheme, () => false)
}

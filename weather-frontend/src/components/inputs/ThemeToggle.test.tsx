// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ThemeToggle } from './ThemeToggle'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('switches the page theme and remembers the selection across remounts', () => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { setItem })
  const { unmount } = render(<ThemeToggle />)
  fireEvent.click(screen.getByRole('switch', { name: 'Тёмная тема', checked: false }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(setItem).toHaveBeenCalledWith('theme', 'dark')

  unmount()
  render(<ThemeToggle />)
  fireEvent.click(screen.getByRole('switch', { checked: true }))
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(setItem).toHaveBeenLastCalledWith('theme', 'light')
})

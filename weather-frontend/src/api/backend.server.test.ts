import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

it.each([
  [undefined, 'http://127.0.0.1:43000'],
  ['http://backend:3000', 'http://backend:3000'],
  ['https://backend.example/', 'https://backend.example'],
  ['http://[::1]:43000/', 'http://[::1]:43000'],
])('normalizes %s to origin %s', async (input, expected) => {
  vi.stubEnv('WEATHER_BACKEND_URL', input)

  await expect(import('./backend.server')).resolves.toMatchObject({ backendOrigin: expected })
})

it.each([
  '',
  'backend:3000',
  'ftp://backend',
  'https://backend/api',
  'https://backend/api/..',
  'https://backend?',
  'https://backend#',
  'https://username:password@backend',
])('rejects %j as the backend origin', async input => {
  vi.stubEnv('WEATHER_BACKEND_URL', input)

  await expect(import('./backend.server')).rejects.toThrow('WEATHER_BACKEND_URL must be an HTTP(S) origin')
})

import type { AxiosRequestConfig } from 'axios'
import { browserHttp } from './browser'

const sessionOptions = {
  adapter: 'fetch',
  fetchOptions: { credentials: 'same-origin' },
  validateStatus: () => true,
} satisfies AxiosRequestConfig

export async function getSessionStatus(signal: AbortSignal) {
  const response = await browserHttp.get('/auth/me', {
    ...sessionOptions,
    fetchOptions: { ...sessionOptions.fetchOptions, cache: 'no-store' },
    signal,
  })

  return response.status
}

export async function login(username: string, password: string, signal: AbortSignal) {
  const credentials = new TextEncoder().encode(`${username}:${password}`)
  const encodedCredentials = btoa(Array.from(credentials, byte => String.fromCharCode(byte)).join(''))

  const response = await browserHttp.post('/auth/login', undefined, {
    ...sessionOptions,
    headers: { Authorization: `Basic ${encodedCredentials}` },
    signal,
  })

  return response.status
}

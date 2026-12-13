export async function getSessionStatus(signal: AbortSignal) {
  const response = await fetch('/auth/me', {
    cache: 'no-store',
    credentials: 'same-origin',
    signal,
  })

  return response.status
}

export async function login(username: string, password: string, signal: AbortSignal) {
  const credentials = new TextEncoder().encode(`${username}:${password}`)
  const encodedCredentials = btoa(Array.from(credentials, byte => String.fromCharCode(byte)).join(''))

  const response = await fetch('/auth/login', {
    method: 'POST',
    headers: { Authorization: `Basic ${encodedCredentials}` },
    credentials: 'same-origin',
    signal,
  })

  return response.status
}

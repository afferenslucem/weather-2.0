import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { backendOrigin } from '../api/backend.server'

const requestHeaders = ['accept', 'authorization', 'content-type', 'cookie']
const responseHeaders = ['allow', 'cache-control', 'content-type', 'location', 'www-authenticate']

async function forwardRequest(request: Request) {
  const { pathname, search } = new URL(request.url)
  const target = new URL(backendOrigin)
  target.pathname = pathname
  target.search = search

  const headers = new Headers()
  for (const name of requestHeaders) {
    const value = request.headers.get(name)
    if (value !== null) headers.set(name, value)
  }

  const { method, signal } = request
  const body = request.body ? await request.arrayBuffer() : undefined
  const upstream = await fetch(target, { method, headers, body, signal, redirect: 'manual' })
  const outgoingHeaders = new Headers()

  for (const name of responseHeaders) {
    const value = upstream.headers.get(name)
    if (value !== null) outgoingHeaders.set(name, value)
  }
  for (const cookie of upstream.headers.getSetCookie()) {
    outgoingHeaders.append('set-cookie', cookie)
  }

  return new Response(upstream.body, { status: upstream.status, headers: outgoingHeaders })
}

export function loader({ request }: LoaderFunctionArgs) {
  return forwardRequest(request)
}

export function action({ request }: ActionFunctionArgs) {
  return forwardRequest(request)
}

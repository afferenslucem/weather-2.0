import type { ReactNode } from 'react'
import './Page.css'

type PageProps = {
  children: ReactNode
}

export function Page({ children }: PageProps) {
  return <main className="page">{children}</main>
}

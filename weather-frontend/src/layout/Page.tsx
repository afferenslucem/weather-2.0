import type { ReactNode } from 'react'
import './Page.css'

type PageProps = {
  children: ReactNode
  className?: string
}

export function Page({ children, className }: PageProps) {
  return <main className={className ? `page ${className}` : 'page'}>{children}</main>
}

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// The admin dashboard is private. robots.txt disallows /admin, and this keeps
// every nested admin page (including the login screen) out of the index even if
// it is fetched directly.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children
}

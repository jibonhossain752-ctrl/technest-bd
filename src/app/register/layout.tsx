export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Private, transactional or auth-only screen. robots.txt disallows the path;
// this adds the belt-and-braces noindex so the page can never be treated as
// indexable content or as ad inventory.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}

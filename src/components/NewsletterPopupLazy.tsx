'use client'

import { useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { getSession } from '@/lib/auth'
import { shouldShowNewsletterPopup } from '@/lib/newsletter-preferences'

/**
 * Loads the newsletter popup only when it is allowed to appear.
 *
 * The delay is intentionally long and the popup is capped by the helpers in
 * src/lib/newsletter-preferences.ts (never for subscribers, and not again for a
 * week after a dismissal). It must never be the first thing a reader meets.
 */
const DELAY_MS = 60_000

export default function NewsletterPopupLazy() {
  const [Comp, setComp] = useState<ComponentType | null>(null)

  useEffect(() => {
    let signedIn = false
    try {
      signedIn = getSession() !== null
    } catch {
      signedIn = true
    }
    if (signedIn || !shouldShowNewsletterPopup()) return

    const timer = setTimeout(async () => {
      const mod = await import('./NewsletterPopup')
      setComp(() => mod.default)
    }, DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return Comp ? <Comp /> : null
}

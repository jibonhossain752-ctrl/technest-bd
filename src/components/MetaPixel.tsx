'use client'

import { useEffect } from 'react'
import { META_PIXEL_ID } from '@/lib/meta-pixel'
import {
  isPixelAllowed,
  onPixelConsentChange,
  watchTcfConsent,
} from '@/lib/consent'

/**
 * The single owner of the Meta Pixel loader.
 *
 * It used to live in the root layout as a next/script block, which meant the
 * pixel always initialised — including for EEA / UK / Swiss visitors before
 * they had agreed to anything. Now:
 *
 *  - regions where consent is not required (the US, most of the world) load the
 *    pixel immediately, exactly as before;
 *  - consent-required regions load nothing until a grant arrives through
 *    `gadgeterea:consent` (dispatched by the consent banner) or a TCF v2 banner
 *    reports the visitor has consented;
 *  - `isPixelAllowed()` in src/lib/consent.ts is the same decision the event
 *    helpers use, so queued events cannot leak before consent either.
 *
 * The script is injected at runtime with `async`, i.e. non-blocking, and only
 * ever once.
 */
let pixelLoaded = false

function loadPixel() {
  if (pixelLoaded || typeof window === 'undefined') return
  const w = window as unknown as {
    fbq?: (...args: unknown[]) => void
    _fbq?: unknown
  }
  if (typeof w.fbq === 'function') {
    pixelLoaded = true
    return
  }

  const fbq = function (this: unknown, ...args: unknown[]) {
    const self = fbq as unknown as { callMethod?: (...a: unknown[]) => void; queue: unknown[] }
    if (self.callMethod) self.callMethod.apply(fbq, args)
    else self.queue.push(args)
  } as unknown as ((...args: unknown[]) => void) & {
    callMethod?: (...a: unknown[]) => void
    queue: unknown[]
    loaded: boolean
    version: string
    push: unknown
  }

  fbq.queue = []
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.push = fbq
  w.fbq = fbq
  if (!w._fbq) w._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  pixelLoaded = true
  w.fbq('init', META_PIXEL_ID)

  // A pixel initialised late (after consent was just granted) does not always
  // emit Meta's automatic PageView, which would leave the first — and often
  // only — page view of that visit uncounted. Wait for Meta's own beacon, and
  // send one only if none was recorded, so a normal load is never double-counted.
  window.setTimeout(() => {
    try {
      const sent = performance
        .getEntriesByType('resource')
        .some(
          (entry) =>
            entry.name.includes('facebook.com/tr') &&
            entry.name.includes('ev=PageView'),
        )
      if (!sent) w.fbq?.('track', 'PageView')
    } catch {
      /* performance API unavailable — skip the fallback */
    }
  }, 1500)
}

export default function MetaPixel() {
  useEffect(() => {
    if (isPixelAllowed()) {
      loadPixel()
      return
    }

    // Consent required and not granted yet: wait for a grant.
    const stopTcf = watchTcfConsent()
    const unsubscribe = onPixelConsentChange((granted) => {
      if (granted) loadPixel()
    })

    return () => {
      stopTcf()
      unsubscribe()
    }
  }, [])

  return null
}

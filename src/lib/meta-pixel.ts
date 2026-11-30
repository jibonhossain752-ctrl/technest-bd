/**
 * Meta Pixel client helpers.
 *
 * One loader only: src/components/MetaPixel.tsx creates `fbq`, injects
 * fbevents.js (async) and calls `init`, gated on advertising consent. These
 * helpers must never inject a second copy of fbevents.js — doing that made Meta
 * report "Multiple pixels with conflicting versions" and produced "fbq is not
 * defined" console errors. Instead, an event fired in the brief window before
 * the loader runs is queued here and flushed as soon as `fbq` exists.
 */

import { getProductBySlug } from '@/data/products'
import { isPixelAllowed } from '@/lib/consent'

export const META_PIXEL_ID = '2109685666607933'

const DEDUP_MS = 2000
const lastFired: Record<string, number> = {}

/** How long to wait for the layout's bootstrap before dropping queued calls. */
const FLUSH_INTERVAL_MS = 250
const FLUSH_MAX_ATTEMPTS = 40

type FbqArgs = unknown[]

interface PixelWindow {
  fbq?: (...a: FbqArgs) => void
  __fbqDebt?: FbqArgs[]
  __fbqFlushTimer?: number
  __fbqFlushAttempts?: number
}

function callFbq(...args: FbqArgs) {
  try {
    // Consent gate: in EEA/UK/CH the pixel only receives events after an
    // explicit grant. Dropping here means nothing is queued and replayed.
    if (!isPixelAllowed()) return

    const w = window as unknown as PixelWindow
    if (typeof w.fbq === 'function') {
      w.fbq(...args)
      return
    }

    // Base code has not run yet: queue, and retry until it does.
    const debt = (w.__fbqDebt ??= [])
    debt.push(args)
    if (w.__fbqFlushTimer) return

    w.__fbqFlushAttempts = 0
    w.__fbqFlushTimer = window.setInterval(() => {
      const done = () => {
        window.clearInterval(w.__fbqFlushTimer)
        w.__fbqFlushTimer = 0
        w.__fbqDebt = []
      }
      w.__fbqFlushAttempts = (w.__fbqFlushAttempts ?? 0) + 1
      if (typeof w.fbq === 'function') {
        for (const queued of w.__fbqDebt ?? []) w.fbq(...queued)
        done()
        return
      }
      if (w.__fbqFlushAttempts >= FLUSH_MAX_ATTEMPTS) done()
    }, FLUSH_INTERVAL_MS)
  } catch {
    /* pixel must never break the page */
  }
}

/** Dedupe identical pixel calls within a short window (mirrors the internal tracker). */
function dedupKey(name: string, params?: Record<string, unknown>): string {
  try {
    return name + '|' + JSON.stringify(params ?? {})
  } catch {
    return name
  }
}

export function pixelTrack(name: string, params?: Record<string, unknown>) {
  const key = dedupKey(name, params)
  const now = Date.now()
  if (lastFired[key] && now - lastFired[key] < DEDUP_MS) return
  lastFired[key] = now
  callFbq('track', name, params)
}

export function pixelTrackCustom(name: string, params?: Record<string, unknown>) {
  const key = dedupKey(name, params)
  const now = Date.now()
  if (lastFired[key] && now - lastFired[key] < DEDUP_MS) return
  lastFired[key] = now
  callFbq('trackCustom', name, params)
}

/**
 * Standard Meta event params for a product, using the site's own product
 * data as the single source of truth. `value` is only included when a real
 * price exists — never a placeholder.
 */
export function productEventParams(slug: unknown): Record<string, unknown> {
  if (typeof slug !== 'string' || !slug) return {}
  const p = getProductBySlug(slug)
  if (!p) {
    return {
      content_name: slug,
      content_ids: [slug],
      content_type: 'product',
      currency: 'USD',
    }
  }
  const params: Record<string, unknown> = {
    content_name: p.name,
    content_ids: [p.slug],
    content_type: 'product',
    content_category: p.category,
    currency: 'USD',
  }
  if (typeof p.price === 'number') params.value = p.price
  return params
}

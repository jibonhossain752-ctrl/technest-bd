/**
 * Advertising consent state for the Meta Pixel.
 *
 * Google's consent message (enabled in AdSense → Privacy & messaging) is the
 * site's consent UI; this module is the pixel-side counterpart, so the pixel
 * does not fire for EEA / UK / Swiss visitors before they agree.
 *
 * Region comes from the `geo_region` cookie set in src/middleware.ts. Consent
 * choice is stored in localStorage and can be changed by dispatching
 * `gadgeterea:consent` or calling grantPixelConsent()/denyPixelConsent().
 */

export const PIXEL_CONSENT_KEY = 'gadgeterea_pixel_consent'
export const PIXEL_CONSENT_EVENT = 'gadgeterea:consent'

export type Region = 'eea' | 'other'

function readCookie(name: string): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : ''
}

/** Coarse region from the middleware cookie; defaults to "other". */
export function getRegion(): Region {
  return readCookie('geo_region') === 'eea' ? 'eea' : 'other'
}

/** True when the visitor's region requires consent before advertising pixels. */
export function pixelConsentRequired(): boolean {
  return getRegion() === 'eea'
}

/** Stored choice: 'granted' | 'denied' | null (no choice yet). */
export function getPixelConsent(): 'granted' | 'denied' | null {
  try {
    const value = window.localStorage.getItem(PIXEL_CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

/**
 * Whether the pixel may run right now. Regions that do not require consent
 * always may; consent-required regions only after an explicit grant, so an
 * undecided visitor is treated as a refusal.
 */
export function isPixelAllowed(): boolean {
  if (typeof window === 'undefined') return false
  if (!pixelConsentRequired()) return true
  return getPixelConsent() === 'granted'
}

function setPixelConsent(value: 'granted' | 'denied') {
  try {
    window.localStorage.setItem(PIXEL_CONSENT_KEY, value)
  } catch {
    /* storage unavailable — the choice lasts for this page only */
  }
  window.dispatchEvent(new CustomEvent(PIXEL_CONSENT_EVENT, { detail: { granted: value === 'granted' } }))
}

/** Grant advertising consent (e.g. from the consent banner's accept action). */
export function grantPixelConsent() {
  setPixelConsent('granted')
}

/** Withdraw or refuse advertising consent. */
export function denyPixelConsent() {
  setPixelConsent('denied')
}

/** Subscribe to consent changes. Returns an unsubscribe function. */
export function onPixelConsentChange(handler: (granted: boolean) => void): () => void {
  const listener = (event: Event) => {
    const granted = (event as CustomEvent<{ granted?: boolean }>).detail?.granted === true
    // A choice announced by something else (a CMP bridge, for example) has to
    // stick for the rest of the visit too, so record it without re-dispatching.
    try {
      window.localStorage.setItem(PIXEL_CONSENT_KEY, granted ? 'granted' : 'denied')
    } catch {
      /* storage unavailable — the choice lasts for this page only */
    }
    handler(granted)
  }
  window.addEventListener(PIXEL_CONSENT_EVENT, listener)
  return () => window.removeEventListener(PIXEL_CONSENT_EVENT, listener)
}

interface TcfData {
  gdprApplies?: boolean
  eventStatus?: string
  purpose?: { consents?: Record<string, boolean> }
}

type TcfApi = (
  command: string,
  version: number,
  callback: (data: TcfData, success: boolean) => void,
) => void

/**
 * Bridge to the TCF v2 consent message Google serves for AdSense
 * (`__tcfapi`). The CMP loads asynchronously, so the API is usually absent when
 * this component mounts: poll for it, register a listener, then read the
 * current decision once.
 *
 * Mapping: GDPR not applicable → the pixel may run (it was only held back
 * because the region tag guessed EEA). Purpose 1 (store/access information) plus
 * purposes 3 and 4 (create a profile, select personalised ads) all granted →
 * advertising consent, so the pixel may run. A completed choice without those
 * consents → refused, which also covers a visitor withdrawing consent later in
 * the message. Anything reported before the visitor acts is left undecided.
 */
export function watchTcfConsent(): () => void {
  if (typeof window === 'undefined') return () => {}

  let cancelled = false
  let registered = false
  let attempts = 0
  let timer: number | undefined

  const handler = (data?: TcfData) => {
    if (!data || cancelled) return
    if (data.gdprApplies === false) {
      grantPixelConsent()
      return
    }
    if (data.gdprApplies !== true) return
    const consents = data.purpose?.consents ?? {}
    const granted =
      consents['1'] === true && consents['3'] === true && consents['4'] === true
    if (granted) {
      grantPixelConsent()
      return
    }
    // A refusal is only recorded once the visitor has actually answered the
    // message. Before that the CMP reports "no consents yet" for every purpose,
    // which is indistinguishable from a refusal — storing it would show
    // "declined" to someone who has not chosen and would also overwrite a grant
    // made through `gadgeterea:consent`. Undecided stays undecided, and the
    // pixel stays off either way.
    if (data.eventStatus === 'useractioncomplete') denyPixelConsent()
  }

  const tick = () => {
    if (cancelled || registered) return
    const tcf = (window as unknown as { __tcfapi?: TcfApi }).__tcfapi
    if (typeof tcf === 'function') {
      registered = true
      try {
        tcf('addEventListener', 2, handler)
        tcf('getTCData', 2, handler)
      } catch {
        /* a broken CMP must not break the page */
      }
      return
    }
    // Give the CMP ~10s to appear, then stop polling.
    if (++attempts > 20) return
    timer = window.setTimeout(tick, 500)
  }

  tick()

  return () => {
    cancelled = true
    if (timer) window.clearTimeout(timer)
  }
}

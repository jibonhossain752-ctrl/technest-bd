/**
 * One place for the newsletter popup's browser-side preferences.
 *
 * The popup is a marketing interruption, so it has to be capped: a visitor who
 * closes it, or who has already subscribed or signed in, must not see it again
 * on their next page view. These keys live here so the loader and the popup
 * cannot drift apart.
 */

export const NEWSLETTER_SUBSCRIBED_KEY = 'technest-newsletter-subscribed'
export const NEWSLETTER_DISMISSED_KEY = 'technest-newsletter-dismissed-at'

/** Days to wait after a dismissal before the popup may appear again. */
export const NEWSLETTER_DISMISS_DAYS = 7

const DAY_MS = 24 * 60 * 60 * 1000

/** Human-readable cap, used in the popup copy. */
export const NEWSLETTER_DISMISS_LABEL = 'a week'

/**
 * True when the popup may be shown: not subscribed, not dismissed within the
 * cap, and not blocked by storage being unavailable.
 */
export function shouldShowNewsletterPopup(): boolean {
  try {
    if (window.localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) === '1') return false
    const raw = window.localStorage.getItem(NEWSLETTER_DISMISSED_KEY)
    if (raw) {
      const dismissedAt = Number(raw)
      if (Number.isFinite(dismissedAt) && Date.now() - dismissedAt < NEWSLETTER_DISMISS_DAYS * DAY_MS) {
        return false
      }
    }
    return true
  } catch {
    return false
  }
}

/** Remember a dismissal so the popup stays away for the cap period. */
export function markNewsletterPopupDismissed() {
  try {
    window.localStorage.setItem(NEWSLETTER_DISMISSED_KEY, String(Date.now()))
  } catch {
    /* storage unavailable — the popup simply may reappear next visit */
  }
}

/** Remember a successful signup: never ask this browser again. */
export function markNewsletterSubscribed() {
  try {
    window.localStorage.setItem(NEWSLETTER_SUBSCRIBED_KEY, '1')
    window.localStorage.removeItem(NEWSLETTER_DISMISSED_KEY)
  } catch {
    /* storage unavailable */
  }
}

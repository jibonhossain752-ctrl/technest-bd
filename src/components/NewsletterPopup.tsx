'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { track, pixelFor } from '@/lib/tracking'
import {
  NEWSLETTER_DISMISS_LABEL,
  markNewsletterPopupDismissed,
  markNewsletterSubscribed,
} from '@/lib/newsletter-preferences'

/**
 * Newsletter popup. Opened by NewsletterPopupLazy once per capped visit (see
 * src/lib/newsletter-preferences.ts).
 *
 * Deliberately non-blocking: it does not lock page scroll, so a reader can keep
 * scrolling or dismiss it with Escape, the ✕, the backdrop or the "no thanks"
 * button. Every dismissal is remembered for the cap period.
 */
export default function NewsletterPopup() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const shownRef = useRef(false)
  const interactedRef = useRef(false)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  const dismiss = useCallback((method: string) => {
    interactedRef.current = true
    if (shownRef.current) {
      track('newsletter_popup_dismissed', undefined, { method })
    }
    markNewsletterPopupDismissed()
    setOpen(false)
  }, [])

  useEffect(() => {
    shownRef.current = true
    track('newsletter_popup_shown')
    setOpen(true)
    // Move focus into the dialog so keyboard and screen-reader users are not
    // left behind the overlay. Scroll is never locked.
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 50)
    return () => window.clearTimeout(focusTimer)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss('escape')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismiss])

  useEffect(() => {
    const onHide = () => {
      if (shownRef.current && !interactedRef.current) {
        track('newsletter_popup_no_interaction')
      }
    }
    window.addEventListener('pagehide', onHide)
    return () => window.removeEventListener('pagehide', onHide)
  }, [])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '')
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    if (!valid) {
      setStatus('error')
      return
    }
    interactedRef.current = true
    setStatus('success')
    track('newsletter_subscribe', undefined, { location: 'popup' })
    pixelFor('newsletter_subscribe', { email })
    markNewsletterSubscribed()
  }

  if (!open) return null

  return (
    <div className="newsletter-popup-overlay" onClick={() => dismiss('backdrop')}>
      <div
        className="newsletter-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="newsletter-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="newsletter-popup-close"
          onClick={() => dismiss('close-btn')}
          aria-label="Close newsletter signup"
        >
          ✕
        </button>
        <span className="newsletter-popup-emoji" aria-hidden="true">
          📬
        </span>
        <h2 id="newsletter-popup-title">Get Weekly Gadget Deals 🔥</h2>
        <p>
          One email a week with the best deals, new arrivals and buying guides.
          No spam.
        </p>
        {status === 'success' ? (
          <p className="newsletter-msg success">Subscribed! 🎉</p>
        ) : (
          <form onSubmit={handleSubmit} className="newsletter-popup-form">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              aria-label="Your email address"
              required
            />
            <button
              type="submit"
              className="btn btn-accent"
              onClick={() => track('newsletter_popup_subscribe_click')}
            >
              Subscribe
            </button>
          </form>
        )}
        {status === 'error' && (
          <p className="newsletter-msg error">Please enter a valid email.</p>
        )}
        <p className="newsletter-popup-privacy">
          We store your email only to send the newsletter. See our{' '}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <button
          type="button"
          className="newsletter-popup-later"
          onClick={() => dismiss('no-thanks')}
        >
          No thanks — don&apos;t ask again for {NEWSLETTER_DISMISS_LABEL}
        </button>
      </div>
    </div>
  )
}

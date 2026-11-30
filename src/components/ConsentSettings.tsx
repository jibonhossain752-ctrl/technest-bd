'use client'

import { useEffect, useState } from 'react'
import { denyPixelConsent, getPixelConsent, pixelConsentRequired } from '@/lib/consent'

/**
 * "Change your advertising choices" control for /privacy.
 *
 * The consent UI itself is Google's consent message (enabled in AdSense →
 * Privacy & messaging), which exposes `googlefc.showRevocationMessage()`.
 * Where that message is not loaded — the US, for example — there is nothing to
 * re-open, so the button clears this site's own stored pixel consent and the
 * Meta cookies instead, and says so plainly.
 *
 * No third-party script is added here; this only calls an API the page may
 * already have. Consent state is read after mount so the server and client
 * render the same markup (no hydration mismatch).
 */
type GoogleFc = {
  showRevocationMessage?: () => void
  callbackQueue?: { push: (item: Record<string, unknown>) => void }
}

export default function ConsentSettings() {
  const [status, setStatus] = useState('')
  const [stored, setStored] = useState<'granted' | 'denied' | null>(null)
  const [required, setRequired] = useState(false)

  useEffect(() => {
    setStored(getPixelConsent())
    setRequired(pixelConsentRequired())
  }, [])

  function clearMetaCookies() {
    for (const name of ['_fbp', '_fbc']) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.gadgeterea.com; SameSite=Lax`
    }
  }

  function handleClick() {
    const fc = (window as unknown as { googlefc?: GoogleFc }).googlefc
    if (fc?.showRevocationMessage) {
      fc.showRevocationMessage()
      setStatus('Google’s consent message has been reopened. Your choice there applies immediately.')
      return
    }
    if (fc?.callbackQueue) {
      fc.callbackQueue.push({
        CONSENT_DATA_READY: () => {
          const api = (window as unknown as { googlefc?: GoogleFc }).googlefc
          api?.showRevocationMessage?.()
        },
      })
      setStatus('Google’s consent message has been reopened. Your choice there applies immediately.')
      return
    }

    denyPixelConsent()
    clearMetaCookies()
    setStored('denied')
    setStatus(
      'Advertising consent for this browser has been withdrawn, and Meta’s cookies have been deleted. Google’s consent message is not shown in your region; use Google Ad Settings or your browser’s cookie controls to manage ad personalisation.',
    )
  }

  return (
    <div className="consent-settings">
      <p>
        {required
          ? 'Your region requires consent before advertising and measurement cookies load. '
          : 'Your region does not require a consent prompt for advertising cookies, but you can still withdraw consent here. '}
        Current choice in this browser:{' '}
        <strong>{stored === 'granted' ? 'accepted' : stored === 'denied' ? 'declined' : 'not set'}</strong>.
      </p>
      <button type="button" className="btn btn-outline" onClick={handleClick}>
        Review or change advertising consent
      </button>
      <p className="consent-settings-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  )
}

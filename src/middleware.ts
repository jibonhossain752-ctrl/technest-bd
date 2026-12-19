import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Tags each visitor with a coarse region so client code can decide whether
 * advertising consent is required.
 *
 * Vercel supplies the country in `x-vercel-ip-country`; when that header is
 * absent (a self-hosted deployment behind Cloudflare) we also read
 * `cf-ipcountry`. When no country header is present at all, the visitor is
 * treated as EEA (consent required), so the Meta Pixel stays off until
 * consent. We only distinguish "consent required" (EEA, UK, Switzerland) from
 * "not required", and the cookie is deliberately not HttpOnly because the
 * pixel loader in the browser reads it. No other visitor data is stored, and
 * the value is a two-state flag — not a location history.
 */
const CONSENT_REQUIRED_COUNTRIES = new Set([
  // EU / EEA
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
  // UK and Switzerland
  'GB', 'CH',
])

export function middleware(request: NextRequest) {
  // Vercel's header is authoritative whenever it is present, exactly as before.
  let country = (request.headers.get('x-vercel-ip-country') ?? '').trim().toUpperCase()
  if (!country) {
    const cfCountry = (request.headers.get('cf-ipcountry') ?? '').trim().toUpperCase()
    // Cloudflare sends XX (unknown) / T1 (Tor) when it cannot place the visitor;
    // treat those as no country rather than as "consent not required".
    if (/^[A-Z]{2}$/.test(cfCountry) && cfCountry !== 'XX') country = cfCountry
  }
  // No country header at all -> fail closed: require consent (EEA).
  const region = !country || CONSENT_REQUIRED_COUNTRIES.has(country) ? 'eea' : 'other'

  const response = NextResponse.next()
  const existing = request.cookies.get('geo_region')?.value

  if (existing !== region) {
    response.cookies.set('geo_region', region, {
      path: '/',
      maxAge: 60 * 60 * 24,
      sameSite: 'lax',
      // Readable by the browser: this is a public hint, not a secret.
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
    })
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|ads.txt|robots.txt|sitemap.xml|llms.txt).*)',
  ],
}

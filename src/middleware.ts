import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Tags each visitor with a coarse region so client code can decide whether
 * advertising consent is required.
 *
 * Vercel supplies the country in `x-vercel-ip-country`. We only distinguish
 * "consent required" (EEA, UK, Switzerland) from "not required", and the cookie
 * is deliberately not HttpOnly because the pixel loader in the browser reads
 * it. No other visitor data is stored, and the value is a two-state flag — not
 * a location history.
 *
 * Local development has no geo header, so the cookie falls back to "other";
 * that keeps normal tracking testable locally.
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
  const country = (request.headers.get('x-vercel-ip-country') ?? '').toUpperCase()
  const region = CONSENT_REQUIRED_COUNTRIES.has(country) ? 'eea' : 'other'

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

import type { NextConfig } from 'next'

/**
 * Conservative security headers.
 *
 * Only headers that cannot break the site's third parties are set here: no
 * Content-Security-Policy, because AdSense, the Meta Pixel, Supabase and the
 * Amazon links would each need an explicit allow-list and a wrong entry would
 * silently stop ads or tracking. X-Frame-Options is deliberately absent too —
 * it would block nothing useful for a publisher and can interfere with embeds;
 * prefer-clickjacking protection comes from frame-ancestors if a CSP is ever
 * added.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
    ]
  },
}

export default nextConfig

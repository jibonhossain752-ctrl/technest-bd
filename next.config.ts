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
  /**
   * Image optimizer settings.
   *
   * - Five device widths instead of the eight defaults: the storefront's
   *   layouts never exceed 1200px for an image, so 1920/2048/3840 only
   *   produced srcset entries no visitor could ever need.
   * - Four image-size steps for fixed-width slots (thumbnails, deal images).
   * - WebP only: every source in public/ is already WebP, so AVIF would only
   *   re-encode it.
   * - Quality 75 is the only value the site asks for, so it is the only one
   *   the optimizer will serve; anything else is rejected instead of being
   *   silently coerced.
   * - A one-year TTL is safe only because image files are never replaced in
   *   place: a new picture ships under a new file name.
   */
  images: {
    formats: ['image/webp'],
    qualities: [75],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },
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

import IMAGE_VARIANTS from '@/data/imageVariants'

/** Width of the smallest generated variant, the one a thumbnail slot uses. */
const THUMB_WIDTH = 260

export function responsiveSrcset(imageUrl: string | undefined): string | undefined {
  if (!imageUrl) return undefined
  const base = imageUrl.split('/').pop()
  if (!base) return undefined
  const widths = IMAGE_VARIANTS[base]
  if (!widths?.length) return undefined
  return widths
    .map((w) => `${imageUrl.replace(/\.webp$/, '')}-${w}w.webp ${w}w`)
    .join(', ')
}

/**
 * Smallest generated variant of an image, for a thumbnail slot (64–80px boxes).
 *
 * A gallery thumbnail used to point at the full-size file, so opening a Quick
 * Look page downloaded every gallery photo at 640px to fill four 80px squares.
 * The 260w variant covers those boxes up to 3x pixel density. Falls back to the
 * full-size file when that image has no 260w variant, so a thumbnail never
 * points at a file that does not exist.
 */
export function thumbnailSrc(imageUrl: string | undefined): string | undefined {
  if (!imageUrl) return undefined
  const base = imageUrl.split('/').pop()
  const widths = base ? IMAGE_VARIANTS[base] : undefined
  if (!widths?.includes(THUMB_WIDTH)) return imageUrl
  return imageUrl.replace(/\.webp$/, `-${THUMB_WIDTH}w.webp`)
}

/**
 * Decoded-image cache for gallery navigation.
 *
 * The `Image` objects are kept alive in this map, so an image that has been
 * fetched once stays decoded in memory: returning to it neither refetches nor
 * re-decodes it, and an intent preload (hover / press / focus on an arrow or
 * thumbnail) usually has the bitmap ready before the click swaps it in. The
 * same `sizes`/`srcset` pair as the element that will show the image is used,
 * so the preload and the real request pick the same candidate file.
 */
const preloaded = new Map<string, HTMLImageElement>()

export function preloadImage(
  imageUrl: string | undefined,
  sizes?: string,
): void {
  if (!imageUrl || typeof window === 'undefined') return
  const key = `${sizes ?? ''}|${imageUrl}`
  if (preloaded.has(key)) return
  const image = new Image()
  const srcset = responsiveSrcset(imageUrl)
  if (srcset) {
    image.srcset = srcset
    if (sizes) image.sizes = sizes
  }
  image.decoding = 'async'
  image.src = imageUrl
  preloaded.set(key, image)
}
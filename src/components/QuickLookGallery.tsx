'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { responsiveSrcset, thumbnailSrc } from '@/lib/images'
import LightboxGallery from './LightboxGallery'

interface QuickLookGalleryProps {
  images: string[]
  /** Position-matched alt per image (built by src/lib/imageAlt.ts). */
  alts: string[]
  productName: string
  /** Emoji stand-in used when the product has no photo on file. */
  fallbackEmoji: string
  altFallback: string
  /**
   * Spec Score shown on the image badge — the share of this entry's spec fields
   * that are actually filled. It is a completeness indicator, not a rating, and
   * it is deliberately never emitted as schema.
   */
  specScore?: number
  /**
   * Image the variant selector picked, when the page has such a mapping. It
   * only moves the main image; the visitor's own thumbnail/arrow navigation
   * still wins afterwards. Absent on pages without variants or without a map,
   * which then behave exactly as before.
   */
  selectedImage?: string
}

/** Thumbnails shown inline before the "+N" tile takes over. */
const MAX_THUMBS = 3

/** Matches the `sizes` the main image declares, so an intent preload requests
 *  the same candidate file that showing it will. */
const MAIN_SIZES = '(max-width: 900px) 90vw, 520px'

/**
 * Gallery for a Quick Look page, ported from the source layout: ONE framed unit
 * holds the thumbnails and the main image, DOM order [thumbs, main], reversed on
 * small screens so the main image sits on top with a scrollable horizontal thumb
 * row beneath it. From 1024px the thumbs become a vertical rail on the LEFT of
 * the main image.
 *
 * Rendering rules:
 * - Up to MAX_THUMBS + 1 images: every thumbnail renders inline, no tile.
 * - More than that: the first MAX_THUMBS render inline and the last slot becomes
 *   a "+N" tile that opens the lightbox; the main image is click-to-zoom too.
 * - The Spec Score badge rides on the main image box.
 * - Prev/next arrows stay on the image box in both layouts.
 * - With no images the emoji stand-in renders alone, no controls.
 *
 * Loading rules (on-demand images):
 * - The main image box is a stack of the images the visitor has reached. Only
 *   the front (or the variant map's) image is mounted on first render, so a
 *   page open downloads ONE gallery photo; each step (arrow, thumbnail, swipe,
 *   keyboard) mounts exactly one more. Images are never prefetched in the
 *   background.
 * - An arrow or thumbnail that is hovered, pressed or focused preloads the
 *   image it leads to, so intent starts the fetch before the click.
 * - A mounted image stays mounted, so going back is instant and no refetch.
 *   Only the image that is on screen is painted: the active image takes the box
 *   once it is decoded, and until then the image already shown stays in it. No
 *   other mounted layer can paint, so a step never exposes a third image (the
 *   box has a fixed 1:1 ratio, so nothing shifts either).
 */
export default function QuickLookGallery({
  images,
  alts,
  productName,
  fallbackEmoji,
  altFallback,
  specScore,
  selectedImage,
}: QuickLookGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  // The image the page opens on: the variant map's pick when it names one, else
  // the front image. Mounted on first render, so it is the only one fetched.
  const initialIndex = Math.max(0, selectedImage ? images.indexOf(selectedImage) : 0)
  const firstIndex = useRef(initialIndex)
  const [active, setActive] = useState(initialIndex)
  const [mounted, setMounted] = useState<number[]>([initialIndex])
  // Images that are downloaded AND decoded. The page's first image starts here,
  // because it is the LCP candidate and must paint from the server HTML without
  // waiting for hydration. Everything else joins on load, and only the painted
  // layer (below) is ever visible.
  const [loaded, setLoaded] = useState<number[]>([initialIndex])
  // The image that is painted in the box. It becomes the active image once that
  // image is decoded; until then the image already on screen stays painted.
  const [shown, setShown] = useState(initialIndex)

  const total = images.length
  const activeIdx = total ? active % total : 0

  // Only the front layer paints. `active` alone is not enough: a step whose
  // image is still decoding has no pixels to show, and without this the box
  // falls back to whichever mounted image finished loading last — a third image
  // that flashes on its way past.
  const activeReady = loaded.includes(activeIdx)
  const frontIdx = activeReady ? activeIdx : shown

  useEffect(() => {
    if (activeReady && shown !== activeIdx) setShown(activeIdx)
  }, [activeReady, activeIdx, shown])

  // Mounting an image is what fetches it, so this is the only place that ever
  // adds one — from a step, a variant pick or an intent preload.
  const remember = useCallback((position: number) => {
    setMounted((prev) =>
      prev.includes(position) ? prev : [...prev, position].sort((a, b) => a - b),
    )
  }, [])

  const markLoaded = useCallback((position: number) => {
    setLoaded((prev) => (prev.includes(position) ? prev : [...prev, position]))
  }, [])

  // A variant choice moves the main image to its mapped render and lights the
  // matching thumbnail. Keyed on the selected image, so a visitor clicking a
  // thumbnail afterwards is not overridden.
  useEffect(() => {
    if (!selectedImage) return
    const position = images.indexOf(selectedImage)
    if (position >= 0) {
      setActive(position)
      remember(position)
    }
  }, [selectedImage, images, remember])

  // Whatever is being shown is mounted; covers arrow, thumbnail and variant
  // moves through one path.
  useEffect(() => {
    if (total) remember(activeIdx)
  }, [activeIdx, total, remember])

  if (total === 0) {
    return (
      <div className="ql-gallery">
        <span className="ql-gallery-emoji" role="img" aria-label={altFallback}>
          {fallbackEmoji}
        </span>
      </div>
    )
  }

  // More than MAX_THUMBS + 1 images (>4): 3 thumbs + the "+N" tile.
  // MAX_THUMBS + 1 or fewer (≤4): show them ALL inline, no tile.
  const showSeeAll = images.length > MAX_THUMBS + 1
  const inlineThumbs = showSeeAll ? images.slice(0, MAX_THUMBS) : images

  const currentAlt = alts[frontIdx] ?? alts[0] ?? altFallback

  const show = (position: number) => {
    setActive(((position % total) + total) % total)
  }

  const step = (delta: number) => show(activeIdx + delta)

  // Intent: pressing, tapping or focusing the control starts loading the image
  // it leads to, before the click that shows it. Hover is deliberately NOT a
  // trigger — a pointer travelling across the gallery passes over the arrows
  // and the thumbnail rail on its way somewhere else, and would quietly fetch
  // photos the visitor never asked to see.
  const peek = (position: number) => () => remember(((position % total) + total) % total)

  return (
    <div className="ql-gallery">
      <div className="ql-gallery-shell">
        <div className="ql-gallery-rail">
          {inlineThumbs.map((image, position) => (
            <button
              key={image}
              type="button"
              className={position === activeIdx ? 'ql-gallery-thumb active' : 'ql-gallery-thumb'}
              onClick={() => show(position)}
              // Press / tap / focus, not hover: a mouse sweeping across the rail
              // is not intent to view a specific photo, and hovering would
              // quietly mount images the visitor never asked for.
              onPointerDown={peek(position)}
              onTouchStart={peek(position)}
              onFocus={peek(position)}
              aria-label={`Show image ${position + 1} of ${images.length}`}
              aria-current={position === activeIdx}
            >
              {/* Decorative: the main image below carries the alt. The 260w
                  variant fills an 80px box, so a thumbnail never pulls a
                  full-size gallery photo. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbnailSrc(image)} alt="" width={80} height={80} loading="lazy" />
            </button>
          ))}

          {showSeeAll && (
            <button
              type="button"
              className={
                activeIdx >= MAX_THUMBS
                  ? 'ql-gallery-thumb ql-gallery-seeall active'
                  : 'ql-gallery-thumb ql-gallery-seeall'
              }
              onClick={() => setOpenIndex(activeIdx)}
              aria-label={`See all ${images.length} images`}
            >
              {/* Decorative: the tile is a control, and the count is the label. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbnailSrc(images[MAX_THUMBS])} alt="" width={80} height={80} loading="lazy" />
              <span className="ql-gallery-seeall-count">+{images.length - MAX_THUMBS}</span>
            </button>
          )}
        </div>

        <div className="ql-gallery-stage">
          {typeof specScore === 'number' && (
            <div className="ql-spec-score">
              <span className="ql-spec-score-label">Spec Score</span>
              <span className="ql-spec-score-value">{specScore}%</span>
            </div>
          )}

          <button
            type="button"
            className={showSeeAll ? 'ql-gallery-main zoomable' : 'ql-gallery-main'}
            onClick={showSeeAll ? () => setOpenIndex(activeIdx) : undefined}
            aria-label={`${currentAlt}${showSeeAll ? ' — open larger view' : ''}`}
          >
            <span className="ql-gallery-figure">
              {mounted.map((position) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={images[position]}
                  src={images[position]}
                  srcSet={responsiveSrcset(images[position])}
                  sizes={MAIN_SIZES}
                  alt={alts[position] ?? altFallback}
                  width={640}
                  height={640}
                  className={position === frontIdx ? 'ql-gallery-img active' : 'ql-gallery-img'}
                  data-loaded={loaded.includes(position) ? 'true' : undefined}
                  // The page's front image is the LCP candidate; everything
                  // mounted later is a navigation step, not a first paint.
                  fetchPriority={position === firstIndex.current ? 'high' : undefined}
                  aria-hidden={position === frontIdx ? undefined : true}
                  ref={(element) => {
                    // An image served from cache can finish before React
                    // attaches onLoad; `complete` catches that case so the
                    // first image is never left at opacity 0.
                    if (element?.complete) markLoaded(position)
                  }}
                  onLoad={(event) => {
                    // "Ready" has to mean ready to paint, not only downloaded:
                    // decoding first keeps the one-frame swap off a frame the
                    // compositor cannot fill yet.
                    const element = event.currentTarget
                    const done = () => markLoaded(position)
                    if (element.decode) element.decode().then(done, done)
                    else done()
                  }}
                />
              ))}
            </span>
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="ql-gallery-arrow left"
                onClick={() => step(-1)}
                onPointerDown={peek(activeIdx - 1)}
                onTouchStart={peek(activeIdx - 1)}
                onFocus={peek(activeIdx - 1)}
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                type="button"
                className="ql-gallery-arrow right"
                onClick={() => step(1)}
                onPointerDown={peek(activeIdx + 1)}
                onTouchStart={peek(activeIdx + 1)}
                onFocus={peek(activeIdx + 1)}
                aria-label="Next image"
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>

      {openIndex !== null && (
        <LightboxGallery
          images={images}
          alts={alts}
          ariaLabelBase={productName}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  )
}

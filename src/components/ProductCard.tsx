'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Product } from '@/data/products'
import { formatUSD } from '@/data/products'
import { productImageAlt } from '@/lib/imageAlt'
import RatingStars from './RatingStars'
import AffiliateButton from './AffiliateButton'
import { affiliateDisclosure, getAffiliateLink } from '@/data/affiliate-links'
import { useCart } from '@/context/useCart'
import { track, pixelFor } from '@/lib/tracking'
import { responsiveSrcset } from '@/lib/images'

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

const BADGE_LABEL: Record<string, string> = {
  hot: '🔥 Hot',
  new: 'NEW',
  sale: 'SALE',
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const { buyNow } = useCart()
  const router = useRouter()
  const cardRef = useRef<HTMLElement>(null)
  const seen = useRef(false)

  useEffect(() => {
    const el = cardRef.current
    if (!el || seen.current) return
    let done = false
    const io = new IntersectionObserver(
      (entries) => {
        if (done) return
        for (const entry of entries) {
          if (entry.isIntersecting) {
            done = true
            seen.current = true
            track('product_impression', undefined, {
              product_slug: product.slug,
              product_name: product.name.slice(0, 200),
            })
            io.disconnect()
            return
          }
        }
      },
      { rootMargin: '100px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
    }
  }, [product.slug, product.name])

  const discount =
    product.oldPrice && product.price != null
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0

  const handleBuyNow = () => {
    buyNow(product, 1)
    router.push('/checkout')
  }

  // The label must name the destination: these links leave the site for
  // Amazon, so "Buy Now" alone would hide where the purchase happens.
  const buyNowLabel = product.buyUrl ? 'Buy on Amazon ↗' : 'Add to list'

  // The card's buy slot follows the same order as the detail page: a link from
  // src/data/affiliate-links.ts first, then the product's own buyUrl, then the
  // existing cart fallback. With no entry nothing changes at all.
  const affiliate = getAffiliateLink(product.slug)

  const trackAffiliate = () => {
    track('affiliate_click', undefined, {
      product_slug: product.slug,
      product_name: product.name.slice(0, 200),
      location: 'product-card',
    })
    pixelFor('affiliate_click', { product_slug: product.slug })
  }

  return (
    <article className="product-card" ref={cardRef}>
      <Link
        href={product.cardHref ?? `/product/${product.slug}`}
        prefetch={false}
        className="product-img"
        aria-label={product.name}
        onClick={() => {
          track('product_card_click', product.cardHref ?? `/product/${product.slug}`, {
            product_slug: product.slug,
          })
        }}
      >
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            srcSet={responsiveSrcset(product.imageUrl)}
            sizes="(min-width: 768px) 300px, 45vw"
            alt={productImageAlt(product)}
            className="product-img-el"
            loading="lazy"
            width={400}
            height={400}
          />
        ) : (
          <span
            className="product-emoji"
            role="img"
            aria-label={productImageAlt(product)}
          >
            {product.image}
          </span>
        )}
        {product.badge && (
          <span className={`product-badge ${product.badge}`}>
            {BADGE_LABEL[product.badge]}
          </span>
        )}
        {discount > 0 && (
          <span className="product-badge discount">-{discount}%</span>
        )}
      </Link>

      <div className="product-info">
        <Link
          href={`/shop/${product.categorySlug}`}
          className="product-cat"
        >
          {product.category}
        </Link>
        <Link
          href={product.cardHref ?? `/product/${product.slug}`}
          prefetch={false}
          className="product-name"
        >
          {product.name}
        </Link>
        <RatingStars rating={product.rating} reviews={product.reviews} />
        <div className="product-price">
          <strong>{formatUSD(product.price)}</strong>
          {product.oldPrice && (
            <span className="old">{formatUSD(product.oldPrice)}</span>
          )}
        </div>
        <div className="product-actions">
          <button
            type="button"
            className="add-cart"
            onClick={() => onAddToCart?.(product)}
          >
            Add to Cart
          </button>
          {affiliate ? (
            <AffiliateButton slug={product.slug} className="buy-now" showDisclosure={false} />
          ) : product.buyUrl ? (
            <a
              href={product.buyUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="buy-now"
              onClick={trackAffiliate}
            >
              {buyNowLabel}
            </a>
          ) : (
            <button
              type="button"
              className="buy-now"
              onClick={handleBuyNow}
            >
              {buyNowLabel}
            </button>
          )}
        </div>
        {/* The commission line sits outside the flex row so the two buttons keep
            their widths; it renders only alongside the button above. */}
        {affiliate && (
          <p className="product-disclosure">{affiliateDisclosure(affiliate.merchant)}</p>
        )}
      </div>
    </article>
  )
}

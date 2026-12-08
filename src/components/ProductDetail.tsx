'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Product } from '@/data/products'
import { formatUSD } from '@/data/products'
import { SITE } from '@/lib/site'
import { productImageAlt } from '@/lib/imageAlt'
import { responsiveSrcset } from '@/lib/images'
import RatingStars from './RatingStars'
import AffiliateButton from './AffiliateButton'
import { getAffiliateLink } from '@/data/affiliate-links'
import { useCart } from '@/context/useCart'
import { track, pixelFor } from '@/lib/tracking'

const BADGE_LABEL: Record<string, string> = {
  hot: '🔥 Hot',
  new: 'NEW',
  sale: 'SALE',
}

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart, buyNow } = useCart()
  const router = useRouter()
  const [qty, setQty] = useState(1)

  const handleBuyNow = () => {
    buyNow(product, qty)
    router.push('/checkout')
  }

  // An entry in src/data/affiliate-links.ts takes the primary CTA slot, so a
  // product never shows two buttons to the same store. With no entry the page
  // renders exactly as it did before — the product's own buyUrl, or the
  // cart fallback when it has none.
  const affiliate = getAffiliateLink(product.slug)

  const buyNowButton = affiliate ? (
    <AffiliateButton
      slug={product.slug}
      className="btn btn-accent buy-now"
      disclosureClassName="product-disclosure"
    />
  ) : product.buyUrl ? (
    <a
      href={product.buyUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="btn btn-accent buy-now"
      onClick={() => {
        track('affiliate_click', undefined, {
          product_slug: product.slug,
          product_name: product.name.slice(0, 200),
          location: 'product-detail',
        })
        pixelFor('affiliate_click', { product_slug: product.slug })
      }}
    >
      Buy on Amazon ↗
    </a>
  ) : (
    <button
      type="button"
      className="btn btn-accent buy-now"
      onClick={handleBuyNow}
    >
      Add to list
    </button>
  )

  return (
    <div className="buy-actions">
      <div className="qty-selector">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span>{qty}</span>
        <button
          type="button"
          onClick={() => setQty((q) => q + 1)}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      {buyNowButton}
      <button
        type="button"
        className="btn btn-outline add-cart-btn"
        onClick={() => {
          for (let i = 0; i < qty; i++) addToCart(product)
        }}
      >
        Add to Cart
      </button>
      {product.buyUrl && !affiliate ? (
        <p className="product-disclosure">
          {SITE.amazonDisclosure} The button above opens the Amazon listing,
          where payment, delivery and returns are handled.
        </p>
      ) : null}
    </div>
  )
}

export function ProductDetailHero({ product }: { product: Product }) {
  const discount =
    product.oldPrice && product.price != null
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0

  useEffect(() => {
    track('product_view', `/product/${product.slug}`, {
      product_slug: product.slug,
      product_name: product.name.slice(0, 200),
    })
    pixelFor('product_view', { product_slug: product.slug })
  }, [product.slug, product.name])

  return (
    <div className="product-detail-hero">
      <div className="pd-image">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            // The generated 260/360/520/720 variants, so a phone and a desktop
            // each pick a file near their own box instead of the 640px source.
            srcSet={responsiveSrcset(product.imageUrl)}
            sizes="(min-width: 900px) 520px, 92vw"
            alt={productImageAlt(product)}
            className="pd-image-el"
            width={640}
            height={640}
            fetchPriority="high"
          />
        ) : (
          <span
            className="pd-emoji"
            role="img"
            aria-label={productImageAlt(product)}
          >
            {product.image}
          </span>
        )}
        {discount > 0 && (
          <span className="product-badge discount pd-discount">
            -{discount}%
          </span>
        )}
      </div>
      <div className="pd-info">
        <div className="pd-title-row">
          <h1>{product.name}</h1>
          {product.badge && (
            <span className={`product-badge ${product.badge}`}>
              {BADGE_LABEL[product.badge]}
            </span>
          )}
        </div>
        <RatingStars rating={product.rating} reviews={product.reviews} />
        <div className="pd-price">
          <strong>{formatUSD(product.price)}</strong>
          {product.oldPrice && (
            <span className="old">{formatUSD(product.oldPrice)}</span>
          )}
          {discount > 0 && <span className="save">Save {discount}%</span>}
        </div>
        <p className="pd-desc">{product.description}</p>
        <AddToCartButton product={product} />
        <ul className="pd-perks">
          <li>🛒 Purchase completes securely on Amazon</li>
          <li>📦 Delivery and returns follow Amazon’s policies</li>
          <li>🔎 Details summarised from the Amazon listing</li>
        </ul>
      </div>
    </div>
  )
}

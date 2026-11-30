import Link from 'next/link'
import { PRODUCTS } from '@/data/products'
import { responsiveSrcset } from '@/lib/images'
import { productImageAlt } from '@/lib/imageAlt'

export default function StaticHero() {
  const product = [...PRODUCTS]
    .filter((p) => p.imageUrl)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0]

  if (!product) return null

  return (
    <section className="hero-static">
      <div className="container hero-static-inner">
        <div className="hero-static-text">
          <span className="hero-static-badge">🔥 Trending This Week</span>
          <h1>
            Trending Gadgets & Amazon Finds:{' '}
            <span className="hero-static-name">{product.name}</span>
          </h1>
          <p className="hero-static-sub">{product.description}</p>
          <Link href="/blog" className="btn btn-accent hero-static-cta">
            Browse Buying Guides
          </Link>
        </div>
        <div className="hero-static-img">
          {/* sizes must match .hero-static-img-el in globals.css: 420px on
              desktop, and the 140px that min(36vw,140px) caps out at on
              phones. Keep to plain lengths: Chrome's image loader does not
              honour a `min()` inside `sizes`, so it fell back to 100vw and
              fetched a different candidate from the one React preloaded (which
              parsed the function) — that is what made the preload unused. The
              hero is the mobile LCP candidate, so it keeps
              fetchPriority="high". */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            srcSet={responsiveSrcset(product.imageUrl)}
            sizes="(min-width: 768px) 420px, 140px"
            alt={productImageAlt(product)}
            className="hero-static-img-el"
            width={520}
            height={520}
            fetchPriority="high"
          />
          <span className="hero-static-tag">Featured Pick</span>
        </div>
      </div>
    </section>
  )
}

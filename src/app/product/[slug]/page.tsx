export const revalidate = 43200

// Only slugs returned by generateStaticParams exist. Anything else is a real
// 404 rather than a 200 that renders the not-found view.
export const dynamicParams = false

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug, getRelatedProducts, PRODUCTS } from '@/data/products'
import Breadcrumb from '@/components/ui/Breadcrumb'
import ProductGrid from '@/components/ProductGrid'
import { ProductDetailHero } from '@/components/ProductDetail'
import ProductInfo from '@/components/ProductInfo'
import Reveal from '@/components/ui/Reveal'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) return { title: 'Product Not Found' }

  const title = product.metaTitle ?? product.name
  const description = product.metaDescription ?? product.description
  const keywords = product.primaryKeyword
    ? [product.primaryKeyword, ...(product.secondaryKeywords ?? [])]
    : undefined

  return {
    title,
    description,
    keywords,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `/product/${product.slug}`,
      siteName: 'GadgetErea',
      ...(product.imageUrl
        ? {
            images: [
              {
                url: `https://www.gadgeterea.com${product.imageUrl}`,
                width: 1200,
                height: 1200,
                alt: product.altText ?? product.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: product.imageUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(product.imageUrl
        ? { images: [`https://www.gadgeterea.com${product.imageUrl}`] }
        : {}),
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) notFound()

  const related = getRelatedProducts(product)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.id,
    ...(product.imageUrl
      ? {
          image: [
            `https://www.gadgeterea.com${product.imageUrl}`,
          ],
        }
      : {}),
    ...(product.rating != null && (product.reviews ?? 0) > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviews,
          },
        }
      : {}),
    // An Offer without a price is invalid structured data — omit the whole
    // block when no confirmed price exists rather than emitting a broken Offer.
    ...(product.price != null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: product.price,
            availability: 'https://schema.org/InStock',
            ...(product.buyUrl ? { url: product.buyUrl } : {}),
          },
        }
      : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb
        crumbs={[
          { label: 'Shop', href: '/shop' },
          { label: product.category, href: `/shop/${product.categorySlug}` },
          { label: product.name },
        ]}
      />
      <section className="product-detail container">
        <Reveal>
          <ProductDetailHero product={product} />
        </Reveal>
      </section>
      <ProductInfo product={product} />
      <section className="related-products">
        <div className="container">
          <div className="section-head">
            <h2>You May Also Like</h2>
            <p>Related products in {product.category}</p>
          </div>
          <Reveal>
            <ProductGrid products={related} />
          </Reveal>
        </div>
      </section>
    </>
  )
}

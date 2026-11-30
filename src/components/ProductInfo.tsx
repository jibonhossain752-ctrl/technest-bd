import Link from 'next/link'
import type { Product } from '@/data/products'
import { formatUSD } from '@/data/products'
import { QUICK_LOOK_SLUGS } from '@/data/quick-look'
import { PRICE_DISCLAIMER, SITE } from '@/lib/site'

/**
 * The detail sections under a product's hero.
 *
 * Deliberately built only from data the site can defend: the product's own
 * description and features (taken from the Amazon listing), its rating and
 * review count (Amazon's, labelled), and its price state. There are no
 * invented spec tables, no invented pros/cons and no claims of hands-on
 * testing — where we cannot verify something, the section says where to check
 * it instead. A product with a Quick Look guide links to it rather than
 * duplicating that text here.
 */

interface ProductInfoProps {
  product: Product
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const hasGuide = QUICK_LOOK_SLUGS.includes(product.slug)
  const shortName = product.name.length > 70 ? `${product.name.slice(0, 67)}…` : product.name
  const reviewCount = product.reviews.toLocaleString('en-US')

  const faq: { q: string; a: string }[] = [
    {
      q: `Where can I buy the ${shortName}?`,
      a: 'This site does not sell it. The “Buy on Amazon” button opens the product’s Amazon listing in a new tab, where the purchase, payment, delivery, returns and warranty are handled entirely by Amazon.',
    },
    {
      q: 'Is the price shown here up to date?',
      a:
        product.price != null
          ? `The figure shown is the price we recorded from the listing, not a live quote. ${PRICE_DISCLAIMER}`
          : 'No confirmed price was available for this listing when we last checked, so we show “Price unavailable” rather than a guess. The current price is on the Amazon listing.',
    },
    {
      q: 'Where does the rating come from?',
      a: `The ${product.rating?.toFixed(1) ?? '—'}-star rating and ${reviewCount} reviews are Amazon’s customer figures for this listing, not our own score. Amazon updates them continuously.`,
    },
    {
      q: 'Did you test this product yourselves?',
      a: 'This page is a summary of the retailer’s listing and the manufacturer’s published information rather than a hands-on test. Specifications and features are as published on the listing; check it for the full datasheet, box contents and compatibility before buying.',
    },
  ]

  return (
    <section className="product-extra container">
      <div className="product-extra-grid">
        <article className="product-panel">
          <h2>Overview</h2>
          <p>{product.description}</p>
          <p className="panel-note">
            Listed in {product.category}. Details on this page are summarised
            from the Amazon listing and the manufacturer’s published
            information.
            {hasGuide ? (
              <>
                {' '}
                For the full specification breakdown, read our{' '}
                <Link href={`/quick-look/${product.slug}`}>
                  {product.category} spec sheet
                </Link>
                .
              </>
            ) : null}
          </p>
        </article>

        <article className="product-panel">
          <h2>Key features and specifications</h2>
          <ul className="spec-list">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <p className="panel-note">
            As listed by the retailer or manufacturer. Confirm the full
            specification on the Amazon listing before buying.
          </p>
        </article>
      </div>

      <article className="product-panel">
        <h2>Things to check before you buy</h2>
        <ul className="consider-list">
          <li>
            <strong>Price and stock:</strong> {formatUSD(product.price)} is the
            price we last recorded. Amazon changes prices often, so confirm the
            current figure on the listing.
          </li>
          <li>
            <strong>Who you are buying from:</strong> the purchase completes on
            Amazon. Delivery times, returns, refunds and any warranty are
            Amazon’s policies — {SITE.brand} cannot process an order, return or
            claim.
          </li>
          <li>
            <strong>Compatibility and box contents:</strong> check the listing’s
            compatibility notes and what is included in the box for your exact
            variant before ordering.
          </li>
          <li>
            <strong>What this page is:</strong> a research summary, not a
            hands-on review. We have not physically tested this product, and we
            do not publish manufacturer claims as if they were independent
            results.
          </li>
        </ul>
      </article>

      <article className="product-panel">
        <h2>Questions before buying</h2>
        <dl className="product-faq">
          {faq.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
        <p className="product-disclosure">{SITE.amazonDisclosure}</p>
      </article>
    </section>
  )
}

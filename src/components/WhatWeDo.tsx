import Link from 'next/link'
import { PRODUCTS } from '@/data/products'
import { POSTS } from '@/data/posts'
import { QUICK_LOOK_SLUGS } from '@/data/quick-look'
import { CATEGORIES } from '@/data/categories'

/**
 * Homepage "What We Do" block. Replaces the old customer-testimonial carousel,
 * which could not be real (this site neither sells nor ships anything, so it
 * has no customers of its own to quote).
 *
 * Every number here is derived from the same data the pages are built from, so
 * it cannot drift or be invented. Server component on purpose: no client JS.
 * Do not add delivery, warranty, support or "our customers" claims.
 */
const dealCount = PRODUCTS.filter(
  (p) => p.price != null && p.oldPrice != null && p.oldPrice > p.price,
).length

const BLOCKS = [
  {
    icon: '📚',
    title: 'Buying Guides',
    count: `${POSTS.length} articles`,
    text: 'In-depth guides that work out what actually matters before you buy — connectors, compatibility, running costs — and cite where the numbers came from.',
    href: '/blog',
    linkLabel: 'Read the guides',
  },
  {
    icon: '🔎',
    title: 'Quick Look',
    count: `${QUICK_LOOK_SLUGS.length} spec sheets`,
    text: 'One page per product for fast comparison: the specification table, what the maker documents, and what they leave out.',
    href: '/quick-look',
    linkLabel: 'Browse spec sheets',
  },
  {
    icon: '🧭',
    title: 'Product Picks',
    count: `${PRODUCTS.length} products · ${CATEGORIES.length} categories`,
    text: 'A curated catalogue across laptops, phones, audio, gaming, cameras and smart home — each with its listing details and current Amazon link.',
    href: '/shop',
    linkLabel: 'See the catalogue',
  },
  {
    icon: '🏷️',
    title: 'Deals',
    count: `${dealCount} discounted listings`,
    text: 'Selected offers where the listing shows a genuine reduction. Prices change on the retailer’s site, so the Amazon listing is always the final word.',
    href: '/deals',
    linkLabel: 'Check the deals',
  },
  {
    icon: '✉️',
    title: 'Weekly Newsletter',
    count: 'Every week',
    text: 'New guides and the deals worth knowing about, sent by email once a week. No daily blasts, and you can unsubscribe at any time.',
    href: '/#newsletter',
    linkLabel: 'How to subscribe',
  },
  {
    icon: '🧾',
    title: 'Editorial Standards',
    count: 'Always on',
    text: 'Research-based, with a clear line between what a maker claims and what is documented. Affiliate links are labelled and never buy a better verdict.',
    href: '/about',
    linkLabel: 'How we work',
  },
]

export default function WhatWeDo() {
  return (
    <section className="what-we-do" id="what-we-do">
      <div className="container">
        <div className="section-head">
          <h2>What We Do</h2>
          <p>
            Independent gadget research, free to read and funded by affiliate
            links — never by the brands we cover.
          </p>
        </div>
        <div className="what-we-do-grid">
          {BLOCKS.map((block) => (
            <article className="what-we-do-card" key={block.title}>
              <span className="standard-icon" aria-hidden="true">
                {block.icon}
              </span>
              <h3>{block.title}</h3>
              <span className="what-we-do-count">{block.count}</span>
              <p>{block.text}</p>
              <Link className="what-we-do-link" href={block.href}>
                {block.linkLabel} →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export const revalidate = 21600

import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import PageIntro from '@/components/ui/PageIntro'
import { PRODUCTS } from '@/data/products'
import { POSTS } from '@/data/posts'
import { QUICK_LOOK_SLUGS } from '@/data/quick-look'
import { CATEGORIES } from '@/data/categories'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About GadgetErea – Independent Gadget Research',
  description:
    'GadgetErea is an independent gadget research site, not a shop. Learn how we choose products, where our specifications and prices come from, and how affiliate links fund the work.',
  alternates: { canonical: '/about' },
  keywords: [
    'independent gadget reviews',
    'amazon finds research',
    'gadget buying guides',
    'how we review gadgets',
    'gadget review site usa',
  ],
  openGraph: {
    siteName: SITE.brand,
    type: 'website',
    url: `${SITE.url}/about`,
    title: 'About GadgetErea – Independent Gadget Research',
    description:
      'An independent gadget research site: how we choose products, where our data comes from, and how affiliate links fund the work.',
    images: [
      {
        url: '/images/blog/best-tech-gifts-under-50.webp',
        width: 1200,
        height: 675,
        alt: 'GadgetErea - trending gadgets and the best Amazon finds',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About GadgetErea – Independent Gadget Research',
    description:
      'An independent gadget research site: how we choose products and how affiliate links fund the work.',
    images: ['/images/blog/best-tech-gifts-under-50.webp'],
  },
}

const VALUES = [
  {
    icon: '🔬',
    title: 'Research First',
    desc: 'Specifications come from the manufacturer’s documentation and the retailer’s listing. Where we haven’t tested something ourselves, we say so instead of implying we have.',
  },
  {
    icon: '🧾',
    title: 'Disclose Everything',
    desc: 'Affiliate links are labelled on every page that carries one, and no brand pays for coverage, placement or a better verdict.',
  },
  {
    icon: '🛒',
    title: 'No Illusions of a Shop',
    desc: 'We don’t take payments, ship orders or run returns. Purchases finish on Amazon, and Amazon’s policies cover delivery, refunds and warranty.',
  },
  {
    icon: '🛠️',
    title: 'Correct and Update',
    desc: 'Listings change and prices move. When we find something inaccurate we fix the page and update its date rather than leaving it to rot.',
  },
]

export default function AboutPage() {
  // Counts are read from the same data the pages are built from, so they are
  // always true and never need hand-editing as the site grows.
  const stats = [
    { value: String(PRODUCTS.length), label: 'Products listed' },
    { value: String(POSTS.length), label: 'Articles published' },
    { value: String(QUICK_LOOK_SLUGS.length), label: 'Spec sheets' },
    { value: String(CATEGORIES.length), label: 'Categories covered' },
  ]

  return (
    <>
      <div className="category-seo-head">
        <Breadcrumb crumbs={[{ label: 'About' }]} />
        <PageIntro
          title="About GadgetErea"
          description="An independent gadget research site — we read the specs, compare the listings, and tell you where to buy."
        />
      </div>
      <section className="about-intro container">
        <div className="about-text">
          <h2>Who We Are</h2>
          <p>
            GadgetErea is an independent technology publication. We research
            consumer electronics and gadgets — laptops, phones, audio gear,
            gaming hardware, cameras, smart home devices and accessories — and
            publish the results as buying guides, comparisons, spec sheets and
            news. We are not a retailer: we do not sell products, take payments
            or ship orders.
          </p>
          <p>
            The site is supported by affiliate links. When a product is worth
            recommending, we link to its Amazon listing and earn a commission if
            you buy through that link. You pay the same price either way, and the
            commission never decides what we cover or what we conclude — every
            page that carries a link says so in plain text.
          </p>
          <p>
            Most of our articles are research-based rather than hands-on. We work
            from manufacturer specifications, the retailer&apos;s listing details
            and documented independent reporting, and our guides state that
            openly. Where an article does involve first-hand use, it says so. We
            would rather tell you what we verified and what we didn&apos;t than
            invent a testing story.
          </p>
        </div>
        <div className="about-stats">
          {stats.map((stat) => (
            <div className="stat-card" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="about-values">
        <div className="container">
          <div className="section-head">
            <h2>How We Work</h2>
            <p>The standards behind every page we publish</p>
          </div>
          <div className="values-grid">
            {VALUES.map((v) => (
              <div className="value-card" key={v.title}>
                <span className="feature-icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta container">
        <h2>Start with the guides</h2>
        <p>
          Every recommendation links to the retailer where you actually buy, with
          the current price confirmed on the listing.
        </p>
        <Link href="/blog" className="btn btn-primary">
          Read the Latest Guides
        </Link>
      </section>
    </>
  )
}

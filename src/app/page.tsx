export const revalidate = 43200

import type { Metadata } from 'next'
import StaticHero from '@/components/StaticHero'
import QuickPills from '@/components/QuickPills'
import LatestBlogPosts from '@/components/LatestBlogPosts'
import WatchAndShop from '@/components/WatchAndShop'
import FeaturedProducts from '@/components/FeaturedProducts'
import Newsletter from '@/components/Newsletter'
import WhyChooseUs from '@/components/WhyChooseUs'
import WhatWeDo from '@/components/WhatWeDo'
import Reveal from '@/components/ui/Reveal'
import { getVideoPostLinks } from '@/lib/postVideoLinks'

export const metadata: Metadata = {
  title: 'Trending Gadgets & Amazon Finds',
  description:
    'Trending gadgets and the best Amazon finds — researched picks, specs and buying guides for cool tech under $50, home gadgets and more.',
  alternates: { canonical: '/' },
  openGraph: {
    siteName: 'GadgetErea',
    type: 'website',
    url: 'https://www.gadgeterea.com/',
    title: 'Trending Gadgets & Amazon Finds | GadgetErea',
    description:
      'Trending gadgets and the best Amazon finds — researched picks, specs and buying guides for cool tech under $50 and home gadgets.',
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
    title: 'Trending Gadgets & Amazon Finds | GadgetErea',
    description:
      'Trending gadgets and the best Amazon finds — researched picks, specs and buying guides for cool tech under $50 and home gadgets.',
    images: ['/images/blog/best-tech-gifts-under-50.webp'],
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  // Not an OnlineStore: this site publishes research and links out to Amazon
  // for every purchase. Organization describes that accurately.
  '@type': 'Organization',
  name: 'GadgetErea',
  url: 'https://www.gadgeterea.com',
  logo: 'https://www.gadgeterea.com/images/logo.png',
  sameAs: [
    'https://www.facebook.com/profile.php?id=61554811563391',
    'https://www.instagram.com/gadgeterea/',
    'https://www.tiktok.com/@gadgeterea',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+880-1746-374416',
    contactType: 'customer service',
    email: 'info@gadgeterea.com',
    availableLanguage: ['English'],
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://www.gadgeterea.com/shop?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
}

export default function HomePage() {
  return (
    <div className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <StaticHero />
      <QuickPills />
      <Reveal className="reveal-blog-posts" delay={0.05}>
        <LatestBlogPosts />
      </Reveal>
      <Reveal className="reveal-watch-shop" delay={0.05}>
        <WatchAndShop postLinks={getVideoPostLinks()} />
      </Reveal>
      <Reveal className="reveal-featured" delay={0.05}>
        <FeaturedProducts />
      </Reveal>
      <Reveal className="reveal-newsletter" delay={0.05}>
        <Newsletter />
      </Reveal>
      <Reveal className="reveal-why" delay={0.05}>
        <WhyChooseUs />
      </Reveal>
      <Reveal className="reveal-what-we-do" delay={0.1}>
        <WhatWeDo />
      </Reveal>
    </div>
  )
}

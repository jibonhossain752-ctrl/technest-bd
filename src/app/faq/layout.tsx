export const revalidate = 43200

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FAQ – How GadgetErea Works',
  description:
    'How GadgetErea works: affiliate links, where prices come from, what the Amazon ratings mean, how we research products, and how returns are handled.',
  alternates: { canonical: '/faq' },
  openGraph: {
    siteName: 'GadgetErea',
    type: 'website',
    url: 'https://www.gadgeterea.com/faq',
    title: 'FAQ – How GadgetErea Works | GadgetErea',
    description:
      'Answers about our affiliate links, prices, ratings, product research and privacy.',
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
    title: 'FAQ – How GadgetErea Works | GadgetErea',
    description:
      'Answers about our affiliate links, prices, ratings, product research and privacy.',
    images: ['/images/blog/best-tech-gifts-under-50.webp'],
  },
}

export default function FaqLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

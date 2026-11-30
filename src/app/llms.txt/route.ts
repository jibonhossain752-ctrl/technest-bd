import { POSTS } from '@/data/posts'
import { PRODUCTS } from '@/data/products'
import { CATEGORIES } from '@/data/categories'

const SITE = 'https://www.gadgeterea.com'

export const dynamic = 'force-static'

export function GET() {
  const lines: string[] = []

  lines.push('# GadgetErea')
  lines.push('')
  lines.push(
    '> GadgetErea is a US-focused tech affiliate publication that researches and',
  )
  lines.push(
    '> curates trending gadgets, laptops, smartphones, audio and smart-home gear.',
  )
  lines.push(
    '> It does not sell products: every product links out to its Amazon listing,',
  )
  lines.push('> where the purchase, delivery and returns are handled.')
  lines.push('')

  lines.push('## Core Pages')
  lines.push('')
  lines.push(`- [Home](${SITE}/): Trending gadgets and Amazon finds, updated weekly`)
  lines.push(`- [Shop](${SITE}/shop): Full product catalog across all categories`)
  lines.push(`- [Deals](${SITE}/deals): Hand-picked weekly discounts`)
  lines.push(`- [Blog](${SITE}/blog): Reviews, buying guides, tips and explainers`)
  lines.push(`- [About](${SITE}/about): What GadgetErea is and how we pick products`)
  lines.push(`- [FAQ](${SITE}/faq): How our affiliate links, prices and research work`)
  lines.push(`- [Contact](${SITE}/contact): How to reach us`)
  lines.push(`- [Privacy Policy](${SITE}/privacy): Cookies, ads and data practices`)
  lines.push(`- [Terms](${SITE}/terms): The terms for using the site`)
  lines.push('')

  lines.push('## Product Categories')
  lines.push('')
  for (const c of CATEGORIES) {
    lines.push(`- [${c.name}](${SITE}/shop/${c.slug})`)
  }
  lines.push('')

  lines.push('## Blog Posts')
  lines.push('')
  const sortedPosts = [...POSTS].sort(
    (a, b) =>
      new Date(b.lastUpdated ?? b.date).getTime() -
      new Date(a.lastUpdated ?? a.date).getTime(),
  )
  for (const p of sortedPosts) {
    lines.push(`- [${p.title}](${SITE}/blog/${p.slug}): ${p.excerpt}`)
  }
  lines.push('')

  lines.push('## Products')
  lines.push('')
  for (const p of PRODUCTS) {
    lines.push(`- [${p.name}](${SITE}/product/${p.slug})`)
  }
  lines.push('')

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400',
    },
  })
}
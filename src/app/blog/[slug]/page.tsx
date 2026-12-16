import type { Metadata } from 'next'

// Unknown slugs must return a real 404: with dynamicParams disabled the route
// only serves the posts generateStaticParams() lists.
export const dynamicParams = false

import { Fragment } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { POSTS, getPostBySlug, type BlogPost } from '@/data/posts'
import { PRODUCTS } from '@/data/products'
import BlogCard from '@/components/BlogCard'
import { toBlogCardPost } from '@/lib/blogCardPost'
import { categoryBadgeClass } from '@/data/blogCategories'
import ShareButtons from '@/components/ShareButtons'
import NewsletterPopup from '@/components/NewsletterPopupLazy'
import TrackedAffiliateLink from '@/components/TrackedAffiliateLink'
import PostFaq from '@/components/PostFaq'
import BlogVideoCard from '@/components/BlogVideoCard'
import { resolveBlogVideo, resolveVideoUploadDate } from '@/lib/video'
import {
  blogHeroAlt,
  blogImageAlts,
  blogInlineAlt,
  dealImageAlt,
  productImageAlt,
} from '@/lib/imageAlt'
import { responsiveSrcset } from '@/lib/images'
import AuthorBio from '@/components/AuthorBio'
import Breadcrumb from '@/components/ui/Breadcrumb'
import { SITE } from '@/lib/site'

interface BlogPostPageProps {
  params: Promise<{ slug: string }>
}

const DEFAULT_KEEP_BROWSING = [
  {
    href: '/deals',
    label: 'Gadget deals online — see this week’s discounts',
  },
  {
    href: '/shop/accessories',
    label: 'Cool tech gadgets under $50 in Accessories',
  },
  {
    href: '/shop/audio-wearables',
    label: 'Trending gadgets — audio & wearables',
  },
]

/**
 * STAGED ROLLOUT: left-align the blog post header (H1, subtitle, meta row)
 * for these two slugs only, so the change can be reviewed before becoming
 * the default for every post. Remove this allow-list and the matching
 * `blog-post-header--left` CSS once approved.
 */
const LEFT_ALIGN_HEADER_SLUGS = new Set<string>([
  'ios-27',
  'overhead-camera-mount-review-jinraiko',
])

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return { title: 'Post Not Found' }
  const metaTitle = post.metaTitle ?? post.title
  const metaDescription = post.metaDescription ?? post.excerpt
  const heroImage = post.heroImage
    ? `https://www.gadgeterea.com${post.heroImage}`
    : undefined
  return {
    title: metaTitle,
    description: metaDescription,
    keywords: [post.primaryKeyword, ...(post.secondaryKeywords ?? [])].filter(
      (k): k is string => Boolean(k),
    ),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: 'article',
      url: `/blog/${post.slug}`,
      siteName: 'GadgetErea',
      // Article freshness, from the same dates the page prints and the
      // BlogPosting markup publishes: the visible "Updated" date wins.
      publishedTime: post.date,
      modifiedTime: post.lastUpdated ?? post.date,
      ...(heroImage
        ? {
            images: [
              {
                url: heroImage,
                width: 1200,
                height: 675,
                alt: post.altText ?? post.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: heroImage ? 'summary_large_image' : 'summary',
      title: metaTitle,
      description: metaDescription,
      ...(heroImage ? { images: [heroImage] } : {}),
    },
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function renderInline(text: string) {
  const parts = text.split('**')
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i}>{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

/**
 * Inline `{ deal }` content block. When the deal names a real catalog product
 * via `productSlug`, render the actual product image (matching the bottom
 * `dealCard`); otherwise fall back to the 🛒 placeholder.
 */
function InlineDealImage({
  name,
  productSlug,
  image,
  imageAlt,
}: {
  name: string
  productSlug?: string
  image?: string
  imageAlt?: string
}) {
  const product = productSlug
    ? PRODUCTS.find((p) => p.slug === productSlug)
    : undefined
  const src = product?.imageUrl ?? image
  // The product's own image is the one rendered when the product has one, so
  // its alt applies; otherwise this is the deal's own image and gets its alt.
  const alt = dealImageAlt(
    { name, imageAlt },
    product?.imageUrl ? product : undefined,
  )
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        // A 58px tile: the small variants keep it from pulling a full-size
        // photo on a phone, where nothing bigger is ever displayed.
        srcSet={responsiveSrcset(src)}
        sizes="58px"
        alt={alt}
        className="deal-card-inline-img-el"
        width={58}
        height={58}
        loading="lazy"
      />
    )
  }
  return (
    <span className="deal-card-inline-img" role="img" aria-label={alt}>
      🛒
    </span>
  )
}

const RELATED_FORMAT_CATEGORIES = new Set([
  'Roundup',
  'Buying Guide',
  'Explainer',
  'Tips & Tricks',
  'Review',
])

const RELATED_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'you', 'are',
  'not', 'but', 'how', 'why', 'what', 'best', 'guide', 'review', 'under',
  'vs', 'can', 'has', 'have', 'its', 'into', 'than', 'them', 'they', 'was',
  'were', 'will', 'when', 'who', 'all', 'more', 'most', 'one', 'out', 'use',
  'using', 'about', 'does', 'really', 'should', 'buy', 'buying', '2025',
  '2026', 'price', 'specs', 'worth', 'get', 'need', 'needs', 'top', 'new',
])

function relatedPostsFor(post: BlogPost, all: BlogPost[]): BlogPost[] {
  const words = (text: string) =>
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .split(' ')
        .filter((w) => w.length > 2 && !RELATED_STOPWORDS.has(w)),
    )
  const keywordWords = (p: BlogPost) =>
    words([p.primaryKeyword ?? '', ...(p.secondaryKeywords ?? [])].join(' '))
  const titleWords = (p: BlogPost) =>
    words([p.title, p.slug.replace(/-/g, ' ')].join(' '))
  const overlap = (a: Set<string>, b: Set<string>) => {
    let n = 0
    for (const w of a) if (b.has(w)) n += 1
    return n
  }

  const postKeywords = keywordWords(post)
  const postTitle = titleWords(post)
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      const keywordScore = overlap(postKeywords, keywordWords(p))
      const titleScore = overlap(postTitle, titleWords(p))
      const sameTopicCategory =
        p.category === post.category &&
        !RELATED_FORMAT_CATEGORIES.has(p.category)
          ? 2
          : 0
      return { p, score: keywordScore * 3 + titleScore * 2 + sameTopicCategory }
    })
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, 3)
    .map(({ p }) => p)
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()

  // Alt text for every image on this page, resolved together so two different
  // pictures never share one description (see src/lib/imageAlt.ts).
  const imageAlts = blogImageAlts(post)

  const related = relatedPostsFor(post, POSTS)
  const deal = post.dealCard
  const product = deal
    ? PRODUCTS.find((p) => p.slug === deal.productSlug)
    : undefined
  const firstDealIdx = post.content.findIndex(
    (b) => typeof b === 'object' && 'deal' in b,
  )
  const firstDeal = post.content.find(
    (b): b is { deal: { name: string; productSlug?: string; price?: string; image?: string; imageAlt?: string; affiliateUrl: string; ctaLabel?: string } } =>
      typeof b === 'object' && 'deal' in b,
  )?.deal
  const inlineDealProduct = firstDeal
    ? PRODUCTS.find((p) => p.slug === firstDeal.productSlug)
    : undefined

  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.schemaHeadline ?? post.title,
    description: post.metaDescription ?? post.excerpt,
    image: post.heroImage ? `https://www.gadgeterea.com${post.heroImage}` : undefined,
    datePublished: post.date,
    dateModified: post.lastUpdated ?? post.date,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'GadgetErea',
      url: 'https://www.gadgeterea.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.gadgeterea.com/gadgeterea-logo.webp',
      },
    },
    mainEntityOfPage: `https://www.gadgeterea.com/blog/${post.slug}`,
  }

  const schemaProduct = product ?? inlineDealProduct
  const schemaProductUrl =
    deal && product ? deal.affiliateUrl : firstDeal?.affiliateUrl
  const inlineDealPrice = firstDeal?.price
    ? Number(firstDeal.price.replace(/[^0-9.]/g, ''))
    : NaN

  const productJsonLd =
    post.schemaRating && schemaProduct
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: schemaProduct.name,
          description: schemaProduct.description,
          ...(schemaProduct.imageUrl
            ? { image: `https://www.gadgeterea.com${schemaProduct.imageUrl}` }
            : post.heroImage
              ? { image: `https://www.gadgeterea.com${post.heroImage}` }
              : {}),
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: post.schemaRating.ratingValue,
            ratingCount: post.schemaRating.ratingCount,
            bestRating: 5,
          },
          offers:
            schemaProduct.price != null
              ? {
                  '@type': 'Offer',
                  url: schemaProductUrl,
                  priceCurrency: 'USD',
                  price: schemaProduct.price,
                  availability: 'https://schema.org/InStock',
                }
              : undefined,
        }
      : firstDeal?.price &&
          Number.isFinite(inlineDealPrice) &&
          inlineDealPrice > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: firstDeal.name,
            ...(firstDeal.image ?? post.heroImage
              ? {
                  image: `https://www.gadgeterea.com${firstDeal.image ?? post.heroImage}`,
                }
              : {}),
            offers: {
              '@type': 'Offer',
              url: firstDeal.affiliateUrl,
              priceCurrency: 'USD',
              ...(Number.isFinite(inlineDealPrice) && inlineDealPrice > 0
                ? { price: inlineDealPrice }
                : {}),
              availability: 'https://schema.org/InStock',
            },
          }
        : null

  const faqPageJsonLd =
    post.faq && post.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faq.map((item) => ({
            '@type': 'Question',
            name: item.question,
            // The visible answer includes the optional link's label, so the
            // marked-up answer text does too.
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.link ? `${item.answer} ${item.link.label}` : item.answer,
            },
          })),
        }
      : null

  /**
   * Optional VideoObject schema, emitted only when the post sets BOTH
   * `videoUrl` and `videoUploadDate`. Thumbnail is reused from the homepage
   * video data when the URL matches a homepage card. Without a real upload
   * date the card still shows but the schema is skipped — never guess a date.
   */
  const resolvedVideo = post.videoUrl
    ? resolveBlogVideo(post.videoUrl, post.videoThumbnail)
    : null
  // Always emit a well-formed datetime: a time without a timezone is stripped
  // back to its date, and a platform that encodes its own UTC time (TikTok)
  // supplies the offset. See resolveVideoUploadDate.
  const uploadDate =
    resolvedVideo && post.videoUploadDate
      ? resolveVideoUploadDate(resolvedVideo, post.videoUploadDate)
      : null
  const videoJsonLd =
    resolvedVideo && uploadDate
      ? {
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: post.videoTitle ?? post.title,
          description:
            post.videoDescription ?? post.metaDescription ?? post.excerpt,
          ...(resolvedVideo.thumbnail
            ? {
                thumbnailUrl: `https://www.gadgeterea.com${resolvedVideo.thumbnail}`,
              }
            : {}),
          uploadDate,
          contentUrl: resolvedVideo.url,
          url: `https://www.gadgeterea.com/blog/${post.slug}`,
          ...(resolvedVideo.embedUrl
            ? { embedUrl: resolvedVideo.embedUrl }
            : {}),
          publisher: {
            '@type': 'Organization',
            name: 'GadgetErea',
            url: 'https://www.gadgeterea.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://www.gadgeterea.com/gadgeterea-logo.webp',
            },
          },
        }
      : null

  return (
    <>
      <Breadcrumb
        crumbs={[
          { label: 'Blog', href: '/blog' },
          { label: post.title },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostingJsonLd),
        }}
      />
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productJsonLd),
          }}
        />
      )}
      {faqPageJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqPageJsonLd),
          }}
        />
      )}
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(videoJsonLd),
          }}
        />
      )}
      <article className="blog-post container">
        <header className="blog-post-header">
          <span className={`blog-card-badge ${categoryBadgeClass(post.category)}`}>
            {post.category}
          </span>
          <h1>{post.title}</h1>
          <p className="blog-post-excerpt">{post.excerpt}</p>
          <div className="blog-meta">
            <span className="blog-meta-avatar" aria-hidden="true">
              {post.author.charAt(0)}
            </span>
            <span>{post.author}</span>
            <span aria-hidden="true">•</span>
            <span>{formatDate(post.date)}</span>
            <span aria-hidden="true">•</span>
            <span>{post.readTime}</span>
          </div>
        </header>

        {post.heroImage ? (
          <figure className="blog-post-hero">
            <Image
              src={post.heroImage}
              alt={imageAlts.hero ?? blogHeroAlt(post)}
              width={1200}
              height={675}
              sizes="(max-width: 768px) 100vw, 900px"
              priority
            />
          </figure>
        ) : (
          <div className="blog-post-emoji" aria-hidden="true">
            {post.emoji}
          </div>
        )}

        <div className="blog-post-body">
          {post.content.map((block, i) =>
            typeof block === 'string' ? (
              <p key={i}>{renderInline(block)}</p>
            ) : 'heading' in block ? (
              <h2 key={`h-${i}`} className="blog-post-h2">
                {block.heading}
              </h2>
            ) : 'subheading' in block ? (
              <h3 key={`sh-${i}`} className="blog-post-h3">
                {block.subheading}
              </h3>
            ) : 'pick' in block ? (
              <Fragment key={`pick-${i}`}>
                <h3 className="blog-post-h3">{block.pick.name}</h3>
                <p>{renderInline(block.pick.body)}</p>
                {block.pick.buyUrl ? (
                  <p className="blog-cta-wrap">
                    <a
                      href={block.pick.buyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-accent blog-cta"
                    >
                      Buy this headset
                    </a>
                  </p>
                ) : null}
              </Fragment>
            ) : 'link' in block ? (
              <p key={`l-${i}`} className="blog-cta-wrap">
                <a
                  href={block.link.href}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-accent blog-cta"
                >
                  {block.link.label}
                </a>
              </p>
            ) : 'list' in block ? (
              <ul key={`lst-${i}`} className="blog-post-list">
                {block.list.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ) : 'deal' in block ? (
              <Fragment key={`deal-${i}`}>
                {i === firstDealIdx && (
                  <p className="affiliate-disclosure">
                    {post.affiliateDisclosure ?? SITE.amazonDisclosure}
                  </p>
                )}
                <div className="deal-card-inline">
                  <InlineDealImage
                    name={block.deal.name}
                    productSlug={block.deal.productSlug}
                    image={block.deal.image}
                    imageAlt={block.deal.imageAlt}
                  />
                  <div className="deal-card-inline-info">
                    <strong>{block.deal.name}</strong>
                    {block.deal.price ? (
                      <span className="deal-card-inline-price">
                        {block.deal.price}
                      </span>
                    ) : null}
                  </div>
                  <TrackedAffiliateLink
                    href={block.deal.affiliateUrl}
                    className="btn btn-accent deal-card-inline-cta"
                    meta={{
                      product_slug: block.deal.name,
                      post_slug: post.slug,
                      location: 'blog-post',
                    }}
                  >
                    {block.deal.ctaLabel ?? 'Check Price on Amazon'}
                  </TrackedAffiliateLink>
                </div>
              </Fragment>
            ) : 'table' in block ? (
              <div key={`tbl-${i}`} className="blog-post-table-wrap">
                <table className="blog-post-table">
                  <thead>
                    <tr>
                      {block.table.headers.map((h, j) => (
                        <th key={j}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.table.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((cell, k) => (
                          <td key={k}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <figure key={`img-${i}`} className="blog-inline-figure">
                <Image
                  src={block.image}
                  alt={imageAlts.inline.get(i) ?? blogInlineAlt(post, block)}
                  width={block.width ?? 900}
                  height={block.height ?? 675}
                  sizes="(max-width: 768px) 100vw, 700px"
                  loading="lazy"
                />
              </figure>
            ),
          )}

          {deal && (
            <>
              <p className="affiliate-disclosure">
                {post.affiliateDisclosure ?? SITE.amazonDisclosure}
              </p>
              <div className="deal-card-inline">
                {product?.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={productImageAlt(product)}
            className="deal-card-inline-img-el"
            width={58}
            height={58}
            loading="lazy"
          />
        ) : (
          <span
            className="deal-card-inline-img"
            role="img"
            aria-label={product ? productImageAlt(product) : deal.productSlug}
          >
            {product?.image ?? '🛒'}
          </span>
        )}
                <div className="deal-card-inline-info">
                  <strong>{product?.name ?? deal.productSlug}</strong>
                </div>
                <TrackedAffiliateLink
                  href={deal.affiliateUrl}
                  className="btn btn-accent deal-card-inline-cta"
                  meta={{
                    product_slug: deal.productSlug,
                    post_slug: post.slug,
                    location: 'blog-post',
                  }}
                >
                  {deal.ctaLabel ?? 'Check Price on Amazon'}
                </TrackedAffiliateLink>
              </div>
            </>
          )}

          {/**
           * Optional in-post video card (reusable). Rendered directly after
           * the last content section (the verdict on recent posts) and before
           * the FAQ. Posts without `videoUrl` render nothing here.
           */}
          {post.videoUrl && (
            <BlogVideoCard
              videoUrl={post.videoUrl}
              title={post.videoTitle ?? post.title}
              posterImage={post.videoThumbnail}
            />
          )}

          {post.faq && post.faq.length > 0 && (
            <PostFaq faq={post.faq} postSlug={post.slug} />
          )}

          <nav className="blog-post-links" aria-label="Related shopping links">
            <h2>Keep Browsing</h2>
            <ul>
              {(post.keepBrowsing ?? DEFAULT_KEEP_BROWSING).map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="blog-share">
          <span className="blog-share-label">Share this post:</span>
          <ShareButtons title={post.title} slug={post.slug} />
        </div>

        <AuthorBio name={post.author} />
      </article>

      <section className="related-posts">
        <div className="container">
          <div className="section-head">
            <h2>Related Posts</h2>
          </div>
          <div className="blog-grid">
            {related.map((p) => (
              <BlogCard
                key={p.slug}
                post={toBlogCardPost(p)}
                trackLocation="related"
                fromSlug={post.slug}
              />
            ))}
          </div>
        </div>
      </section>
      <NewsletterPopup />
    </>
  )
}

import type { BlogPost } from '@/data/posts'

/**
 * The only fields a blog card renders.
 *
 * A card is a client component (it fires `blog_card_click`), so any post object
 * handed to it is serialised into the page's RSC payload. Passing the whole
 * `BlogPost` shipped every in-body block of every listed post — around 60 KB of
 * markup-free JSON on the homepage alone. Passing this projection keeps the
 * tracking, the card and the visual output identical.
 */
export type BlogCardPost = Pick<
  BlogPost,
  | 'slug'
  | 'title'
  | 'excerpt'
  | 'date'
  | 'author'
  | 'readTime'
  | 'category'
  | 'heroImage'
  | 'emoji'
  | 'altText'
>

export function toBlogCardPost(post: BlogPost): BlogCardPost {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: post.date,
    author: post.author,
    readTime: post.readTime,
    category: post.category,
    heroImage: post.heroImage,
    emoji: post.emoji,
    altText: post.altText,
  }
}

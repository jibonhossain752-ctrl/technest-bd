/**
 * Affiliate links for products whose own data carries no `buyUrl` yet.
 *
 * This file is YOURS to edit. Add one entry per product slug when the link is
 * ready; a product with no entry renders no affiliate button at all — no empty
 * button, no placeholder, no dead link — so the site looks exactly as it does
 * today until a link is added, and the button appears on the next deploy.
 *
 * The same map also drives Quick Look pages: a Quick Look entry whose product
 * has no `buyUrl` (for example a spec sheet for a product not yet in the shop)
 * picks its CTA up from here. Informational pages (a product this site does not
 * sell) never render a CTA, and an entry here does not change that.
 *
 * Format — product-level link:
 *
 *   'example-product-slug': {
 *     url: 'https://www.amazon.com/dp/B000000000',
 *     merchant: 'Amazon',
 *   },
 *
 * Per-variant link (only where the page really has selectable variants; the
 * variant key is matched exactly against the option label, and the
 * product-level `url` is the fallback when a variant has no entry):
 *
 *   'example-product-slug': {
 *     url: 'https://www.amazon.com/dp/B000000000',
 *     merchant: 'Amazon',
 *     variants: {
 *       'Example Variant Label': { url: 'https://www.amazon.com/dp/B000000001' },
 *     },
 *   },
 *
 * Rules enforced by src/components/AffiliateButton.tsx and
 * scripts/check-affiliate-links.js:
 * - `url` must start with https://, contain no spaces, and must not contain
 *   "TODO", "placeholder", "example.com" or "#". Anything else renders nothing.
 * - `merchant` is required: it is named in the default button label
 *   ("Check price on <merchant>") and in the disclosure.
 * - `label` is optional and replaces the default label for that link.
 * - `variants` is optional; a variant entry may carry only its own `url`/`label`.
 *
 * Run `npm run affiliate:check` after editing to see which products still have
 * no link and whether any URL is malformed.
 */

import { SITE } from '@/lib/site'

/** One variant's own link. Falls back to the product-level entry. */
export interface AffiliateLinkVariant {
  /** Must be a real https URL; anything else renders nothing. */
  url: string
  /** Optional label override for this variant only. */
  label?: string
}

/** One product's affiliate link. */
export interface AffiliateLink {
  /** The product-level URL — the fallback for every variant. */
  url: string
  /** Store name shown in the label and the disclosure, e.g. "Amazon". */
  merchant: string
  /** Optional label override, used instead of "Check price on <merchant>". */
  label?: string
  /** Optional per-variant links, keyed by the page's option label. */
  variants?: Record<string, AffiliateLinkVariant>
}

/**
 * Product slug → affiliate link. EMPTY on purpose: no link has been supplied
 * yet, so nothing renders anywhere. Never commit a real link here from code —
 * this map is maintained by the site owner.
 */
export const affiliateLinks: Record<string, AffiliateLink> = {}

/** Fragments that mark a URL as unfinished rather than real. */
const REJECTED_FRAGMENTS = ['todo', 'placeholder', 'example.com', '#']

/**
 * Whether a string is a usable affiliate URL. Deliberately strict: a URL that
 * fails any of these checks is treated as "no link", so a half-written entry
 * can never produce a dead or lookalike button.
 */
export function isValidAffiliateUrl(url: string | null | undefined): url is string {
  if (typeof url !== 'string') return false
  if (!url.startsWith('https://')) return false
  if (url.length <= 'https://'.length) return false
  if (/\s/.test(url)) return false
  const lower = url.toLowerCase()
  return !REJECTED_FRAGMENTS.some((fragment) => lower.includes(fragment))
}

/** A link resolved for one product (and optionally one variant). */
export interface ResolvedAffiliateLink {
  url: string
  merchant: string
  label?: string
}

/**
 * The usable link for a product, or undefined when there is none. A variant's
 * own URL wins; otherwise the product-level URL applies. An invalid URL at
 * either level resolves to undefined (no button) rather than a fallback to
 * something the owner did not supply.
 */
export function getAffiliateLink(
  slug: string | null | undefined,
  variant?: string | null,
): ResolvedAffiliateLink | undefined {
  if (!slug) return undefined
  const entry = affiliateLinks[slug]
  if (!entry) return undefined
  const merchant = entry.merchant?.trim()
  if (!merchant) return undefined

  const variantEntry = variant ? entry.variants?.[variant] : undefined
  const url = variantEntry ? variantEntry.url : entry.url
  if (!isValidAffiliateUrl(url)) return undefined

  const label = (variantEntry?.label ?? entry.label)?.trim()
  return label ? { url, merchant, label } : { url, merchant }
}

/**
 * The commission line that belongs beside a button. The Amazon Associates
 * sentence is used verbatim when the merchant is Amazon (the program requires
 * it); any other merchant gets the generic wording, so a non-Amazon link never
 * carries a statement about a program it is not part of.
 */
export function affiliateDisclosure(merchant: string): string {
  if (merchant.trim().toLowerCase() === 'amazon') return SITE.amazonDisclosure
  return 'We may earn a commission if you buy through links on this page, at no extra cost to you.'
}

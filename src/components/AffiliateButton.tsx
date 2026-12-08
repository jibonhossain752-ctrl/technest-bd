import { affiliateDisclosure, getAffiliateLink } from '@/data/affiliate-links'

interface AffiliateButtonProps {
  /** Product slug — the key into src/data/affiliate-links.ts. */
  slug: string
  /** Optional variant label; falls back to the product-level link. */
  variant?: string
  /** The CTA slot's own button class, so the button inherits the site's design. */
  className?: string
  /** Overrides the default "Check price on <merchant>" label. */
  label?: string
  /**
   * Whether to render the commission line directly under the button (default
   * true). Call sites that must keep the disclosure outside a flex row, or that
   * render it themselves in the right place, pass false.
   */
  showDisclosure?: boolean
  /** Class for that line — the surrounding surface's existing muted style. */
  disclosureClassName?: string
}

/**
 * One outbound affiliate button, rendered only when a real link exists.
 *
 * It returns null — nothing at all, not an empty wrapper — when the slug has no
 * entry in src/data/affiliate-links.ts, when the entry's URL fails the checks in
 * that file, or when the entry names no merchant. That is what keeps the site
 * looking and behaving exactly as it does today until the owner adds a link,
 * and means a half-written entry can never produce a dead or lookalike button.
 *
 * A plain server-safe component (no hooks, no client APIs) so the shop and Quick
 * Look pages can render it on the server; when a client component imports it,
 * it simply ships with that component's bundle.
 *
 * The label never suggests this site sells, stocks or ships anything — it names
 * the merchant and the price check. The anchor opens the merchant in a new tab
 * with rel="sponsored nofollow noopener noreferrer", and no tracking, urgency,
 * discount or "best price" wording is added here.
 */
export default function AffiliateButton({
  slug,
  variant,
  className = 'btn btn-accent',
  label,
  showDisclosure = true,
  disclosureClassName = 'affiliate-disclosure',
}: AffiliateButtonProps) {
  const link = getAffiliateLink(slug, variant)
  if (!link) return null

  const text = label?.trim() || link.label || `Check price on ${link.merchant}`

  return (
    <>
      <a
        href={link.url}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className={className}
        aria-label={`${text} — opens ${link.merchant} in a new tab`}
      >
        {text} <span aria-hidden="true">↗</span>
      </a>
      {showDisclosure && (
        <p className={disclosureClassName}>{affiliateDisclosure(link.merchant)}</p>
      )}
    </>
  )
}

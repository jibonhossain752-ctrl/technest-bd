import { PRODUCTS } from './products'
import type { Product } from './products'

/**
 * Quick Look data layer.
 *
 * A Quick Look page is a spec-sheet view of a product, and an entry can get
 * there in one of two ways:
 *
 * 1. LINKED — the `slug` matches a record in the GadgetErea catalog
 *    (`src/data/products.ts`). Nothing is duplicated: the entry adds only what
 *    the catalog does not carry (the grouped spec table, the detail-page
 *    panels, the verified-spec source note and the status flag), and its
 *    category, price and rating come from that record.
 * 2. STANDALONE — the product is not in the shop at all, so the entry carries
 *    its own product facts in `product` (name, category, buyUrl, images,
 *    description, brand/model) and `resolveQuickLook()` builds the
 *    Product-shaped view the components already take. A standalone product is
 *    deliberately NEVER added to `src/data/products.ts`: it gets no shop card
 *    and no /product page, only its Quick Look page.
 *
 * An entry may also be INFORMATIONAL (`informational: true`): a page this store
 * does not sell, so it carries no Amazon buy link and no affiliate disclosure.
 * It is the one shape that can show a price: its `priceBox` carries a
 * manufacturer's own announced figure with a source and a date (memory.md rule
 * 3), which is only allowed because there is no Amazon link beside it. Only
 * manufacturer announcements that this store does not sell belong here, and
 * such an entry must NOT carry a `buyUrl`. An informational entry may carry
 * `officialBuy` — a plain link to the MANUFACTURER's own store, not an
 * affiliate link (first use: Apple HomeView, 2026-11-13) — which is how the
 * page tells a reader where the product is actually sold.
 *
 * Both shapes are resolved through `resolveQuickLook()`. Callers that need a
 * product record should use that rather than reaching into PRODUCTS, so a
 * standalone entry works everywhere a linked one does.
 *
 * RULES (standing rules — see memory.md):
 * - Specs are grouped by category and keyed by the product's slug. Every value
 *   must come from the product's own listing data or a named manufacturer /
 *   retailer source recorded in `specSource`. Never guess a number, a rating
 *   or a warranty term: a missing value stays out of the table.
 * - One price surface only: `priceBox`, a manually entered manufacturer /
 *   official price that ships with its `source` and `asOf` date (memory.md rule
 *   3). A page that carries `priceBox` must carry NO Amazon link — Amazon only
 *   allows an Amazon-served price (Creators/PA API with a timestamp), so a
 *   manual figure can never sit beside a buy button. Catalog prices stay off
 *   this surface: they have no verified date, so the UI shows the call to
 *   action instead (see src/lib/site.ts).
 * - `metaDescription` is required and hand-written per product: the guard in
 *   scripts/check-quick-look.js fails the build when it is missing, outside
 *   120–160 characters, or mentions a price or a review.
 * - Pages exist only for products listed in QUICK_LOOK. A product without an
 *   entry has no Quick Look page (the route 404s), so no thin pages ship.
 */

/** 'available' = shipping now; 'upcoming' = announced, not yet on sale. */
export type QuickLookStatus = 'available' | 'upcoming'

export interface QuickLookSpecRow {
  label: string
  value: string
}

export interface QuickLookSpecGroup {
  /** Group heading in the spec table, e.g. "Audio". */
  group: string
  /** Label/value pairs. Used by most groups. */
  rows?: QuickLookSpecRow[]
  /** Bullet items, for groups that read as a list (e.g. notable limitations). */
  items?: string[]
}

export interface QuickLookOption {
  label: string
  /** Short, factual note about the option — never a price. */
  note?: string
  /**
   * Optional: this option is not offered while another dimension is set to one
   * of `options` (HomeView: Starlight and Rose Pink exist only on the tabletop
   * model). The chip then renders greyed out, disabled and `aria-disabled`, and
   * the selector moves the selection to the first option in this group that is
   * still available. Leave it unset where every combination exists.
   */
  disabledWhen?: { group: string; options: string[] }
}

/**
 * A variant dimension the product really has (model version, colour, bundle).
 * Rendered as the detail page's option chips. Informational only: a selection
 * never changes the price box, whose figures are the manufacturer's published
 * ones.
 */
export interface QuickLookVariant {
  label: string
  options: QuickLookOption[]
  /**
   * Optional caption under this dimension's chips, used instead of the selected
   * option's `note`. For a page whose options depend on another dimension
   * (HomeView's colours), one per-option note cannot describe every combination
   * truthfully; this one sentence can.
   */
  note?: string
}

/**
 * One row of a price box's optional table — a configuration and what it costs
 * (`label` names the setup, `amount` is the display string, `note` is an
 * optional short caveat such as "no mount needed").
 */
export interface QuickLookPriceRow {
  label: string
  amount: string
  note?: string
}

/**
 * One model's price on a page whose variant chips change the figure.
 *
 * Same four fields as the page-wide box (`label`, `amount`, `asOf`, `source`),
 * because the box shows whichever model is selected with the same layout it
 * uses for a single price, plus one short `note` about that model. Every field
 * is checked by the guard exactly like a page-wide figure: the amount needs a
 * digit, `asOf` must be a real ISO date, `source` may not be empty, and neither
 * `label` nor `source` may name Amazon.
 */
export interface QuickLookModelPrice {
  /** What the amount is, e.g. "Nintendo Switch 2 system, system only". */
  label: string
  /** The figure itself, e.g. "$499.99". */
  amount: string
  /** ISO date the figure was read from the source. Rendered as "as of <date>". */
  asOf: string
  /** Where the figure came from, e.g. "Nintendo US store, read October 28, 2026". */
  source: string
  /** One short line about this model only — never another model's figure. */
  note?: string
}

/**
 * A page's one price, typed in by hand by the owner.
 *
 * The figure is hand-entered and may be out of date; `asOf` says when it was
 * typed in and `source` says who supplied it. A page may carry a `priceBox`
 * and an Amazon buy link together — owner decision on 2026-10-21 (see the guard
 * in scripts/check-quick-look.js), which supersedes the earlier rule that the
 * two could not coexist.
 *
 * Either give one headline `amount`, or leave `amount` out and price each
 * variant in `rows` (then `label` is the neutral heading, e.g. "Prices by
 * storage capacity").
 */
export interface QuickLookPriceBox {
  /**
   * The headline: what the amount is (e.g. "Apple's announced US launch
   * price"), or, on a page priced per variant, a neutral heading such as
   * "Prices by storage capacity". Rendered large when `amount` is absent.
   */
  label: string
  /**
   * The single headline figure, e.g. "$299". Omit it on a page priced per
   * variant; each variant's price then lives in `rows`.
   */
  amount?: string
  /** ISO date the figure was read from the source. Rendered as "as of <date>". */
  asOf: string
  /** Where the figure came from, e.g. "Apple Newsroom, October 13, 2026". */
  source: string
  /** Optional caveat under the table (tax, excluded accessories, regions). */
  note?: string
  /** Optional table: full-setup costs across configurations. */
  rows?: QuickLookPriceRow[]
  /**
   * Optional per-model figures, keyed by a variant option label from the page's
   * `variants` (first dimension — the only one a priced page may use, because a
   * second dimension would make "the selected model" ambiguous). The box then
   * shows the selected model's figure instead of `amount`, and the table under
   * it lists every priced model with the selected row highlighted. A model with
   * no entry shows "No price listed" rather than falling back to another
   * model's figure. Only the Nintendo Switch 2 page fills this in (2026-10-28).
   */
  modelPrices?: Record<string, QuickLookModelPrice>
}

/**
 * A manufacturer's own store link for a Quick Look page — the product's page on
 * the maker's store, where the maker sells it directly.
 *
 * This is NOT an affiliate link and not an Amazon link: it is a plain outbound
 * link to the manufacturer, so the page renders it with rel="noopener" and
 * target="_blank" only (never `sponsored`/`nofollow`, which would claim a paid
 * relationship that does not exist) and renders NO Amazon Associates
 * disclosure, because nothing is earned on the click. It is stored separately
 * from `buyUrl` so the Amazon button logic is untouched: a page carries either
 * this link or an Amazon link, never both (the guard fails the build if both
 * are present on one page). A page may carry it beside a `priceBox` — the box
 * shows the maker's own figure and the button goes to the maker's own store.
 *
 * First (and currently only) use: Apple HomeView (2026-11-13).
 */
export interface QuickLookOfficialBuy {
  /** Button text, e.g. "Buy on Apple.com". */
  label: string
  /** The manufacturer's own https store URL. Never an Amazon or affiliate URL. */
  url: string
  /** One short muted line under the button, e.g. where the link opens. */
  note?: string
}

/**
 * The product facts a STANDALONE entry carries itself, because it has no record
 * in src/data/products.ts. Only what the page actually renders is here — and
 * never a price without `priceCheckedOn`, never a rating or review count that
 * did not come from the product's own listing data.
 */
export interface QuickLookProductFields {
  /** Full product name, as the manufacturer and the listing spell it. */
  name: string
  /** Shop category NAME, using the same names as src/data/categories.ts. */
  category: string
  /** Shop category SLUG — drives the aisle link on the card and in the guide. */
  categorySlug: string
  /**
   * The product's own affiliate link — the page's buy button. Required on every
   * standalone entry EXCEPT an `informational` one, which has no purchase path
   * and must leave this unset (the guard fails the build on either mismatch).
   */
  buyUrl?: string
  /** One-sentence description, used as the page lede and the card copy. */
  description: string
  /** Short scan-first lines, rendered as the page's highlight list. */
  features: string[]
  /** Manufacturer brand for the Product schema. Falls back to the name's first word. */
  brand?: string
  /**
   * ISO date this page's content was written. A standalone entry has no catalog
   * record to carry one, so it supplies its own; `resolveQuickLook` passes it
   * through and the sitemap reads it as the page's `lastmod`.
   */
  addedAt?: string
  /** Emoji stand-in, used only when the entry has no images at all. */
  image?: string
  /** Alt text for the first gallery image. Falls back to the product name. */
  altText?: string
  /** Current price. Displayed ONLY together with `priceCheckedOn` (src/lib/site.ts). */
  price?: number | null
  /** List price, shown struck through only when it is higher than `price`. */
  oldPrice?: number
  /** Amazon star rating — always labelled as Amazon's, never as ours. */
  rating?: number | null
  /** Amazon review count, rendered only alongside a rating. */
  reviews?: number
  /** ISO date the price was checked against the listing. No date, no price. */
  priceCheckedOn?: string
  metaTitle?: string
  metaDescription?: string
  primaryKeyword?: string
  secondaryKeywords?: string[]
}

export interface QuickLookEntry {
  /**
   * The page's slug. For a LINKED entry this is a real product slug in
   * src/data/products.ts; for a STANDALONE entry it is its own slug and must
   * not collide with any product or Quick Look slug.
   */
  slug: string
  status: QuickLookStatus
  /**
   * Present ONLY on standalone entries (see the two shapes at the top of this
   * file). Linked entries leave it unset and take these facts from their
   * catalog record instead.
   */
  product?: QuickLookProductFields
  /**
   * Full grouped specification cards, rendered in order. Each group carries
   * either `rows` (label/value) or `items` (bullets), never neither.
   */
  specs: QuickLookSpecGroup[]
  /**
   * The five highlight cards across the top of the detail page: the facts a
   * buyer scans first. Values are short — one figure or one short phrase.
   */
  highlights: QuickLookSpecRow[]
  /** Variant dimensions with verified option labels. Omit when unverified. */
  variants?: QuickLookVariant[]
  /**
   * Optional gallery mapping for a page whose variants really have their own
   * picture: the key is the selected option label from each dimension in
   * `variants` order, joined with " + " ("HomeView (Wall Mounted) + Space Gray"),
   * and the value is an image already listed in `images`. A page that leaves it
   * out behaves exactly as before — selecting a chip changes nothing.
   */
  variantImages?: Record<string, string>
  /** The "Key specifications" panel beside the gallery. */
  keySpecs: QuickLookSpecRow[]
  /** The "Additional info" panel beside the gallery. */
  additionalInfo: QuickLookSpecRow[]
  /**
   * Extra gallery images beyond the product's own `imageUrl`. Only real files
   * that exist in `public/product-images/` may be listed.
   */
  images?: string[]
  /**
   * Purchasable option dimension (colour, bundle, capacity) when the product
   * really has one and the labels are verified. Left unset when unverified.
   */
  options?: QuickLookOption[]
  /**
   * Set on a page that carries NO purchase path: the detail page renders no
   * purchase panel at all (no store button, no price note, no affiliate
   * disclosure) and the entry carries no `buyUrl`. Use it only for a product
   * this store does not sell — a manufacturer announcement whose only real
   * facts are specifications and an announced price.
   */
  informational?: boolean
  /**
   * The one line under the gallery on an informational page, saying the images
   * are illustrations rather than photographs. It lives in the data because the
   * sentence has to name the right manufacturer and date: HomeView's runs from
   * Apple's announcement, which would be false on any other page. An
   * informational entry without it renders no note at all.
   */
  illustrationNote?: string
  /**
   * The manufacturer's own store link, rendered as one primary button below the
   * key-specifications panel (see QuickLookOfficialBuy). Separate from the
   * Amazon `buyUrl`: no affiliate attributes, no disclosure, and never on the
   * same page as an Amazon link. Absent on every page that has none, so those
   * pages render exactly as before.
   */
  officialBuy?: QuickLookOfficialBuy
  /**
   * The page's one price, when the owner has typed one in from a dated
   * manufacturer / official source. Its presence is what makes the page's
   * price box show a figure, and it forbids any Amazon link on that page (see
   * QuickLookPriceBox and memory.md rule 3). Omit it and the box reads "No
   * price listed".
   */
  priceBox?: QuickLookPriceBox
  /**
   * Hand-written alt text, position-matched to `images` (index 0 is the first
   * gallery image, which is also the card and og:image). Written while looking
   * at each file, so it always wins over the generated fallback — same rule as
   * a post's `altText` or an in-body image's `alt` (src/lib/imageAlt.ts). The
   * guard fails the build when the array length does not match the gallery.
   */
  imageAlts?: string[]
  /**
   * Short, human product name used for the H1 and meta title — the brand plus
   * the model exactly as the listing spells them, without the listing's
   * marketing tail. Full catalog `name` stays the source for cards and schema.
   */
  displayName: string
  /**
   * Hand-written meta description, 120–160 characters, no price and no review
   * wording. The guard fails the build when it breaks those limits.
   */
  metaDescription: string
  /**
   * Optional hand-written meta title, used instead of the generated
   * "{displayName} Specs & Buying Guide" pattern when the page covers a subject
   * the pattern misses (for example dimensions on a product people search by
   * size). Same 60-character ceiling as the generated title.
   */
  metaTitle?: string
  /**
   * Where the spec values came from. Shown on the page as a plain-text note so
   * a reader can check them, and used by the guard script as a reminder that
   * every row needs a source.
   */
  specSource: string
  /**
   * ISO date the price was last verified. Absent on purpose for products whose
   * price has not been checked against a dated source — the page then shows no
   * price at all rather than a number that may be stale.
   */
  priceCheckedOn?: string
}

/**
 * Quick Look entries, keyed by product slug. Only products listed here get a
 * /quick-look/<slug> page.
 */
export const QUICK_LOOK: Record<string, QuickLookEntry> = {
  'nothing-ear-open': {
    slug: 'nothing-ear-open',
    displayName: 'Nothing Ear (open)',
    status: 'available',
    product: {
      name: 'Nothing Ear (open)',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Nothing',
      buyUrl: 'https://link.amazon/A0chT8VIE',
      addedAt: '2026-12-08',
      description:
        'Open-ear earbuds with a 14.2 mm titanium-coated driver, 8 hours per charge and 30 hours with the case, built to leave the ear canal clear.',
      features: [
        '14.2 mm dynamic driver with a titanium-coated PET diaphragm',
        'Open-ear design with Nothing’s Sound Seal System',
        'Up to 8 hours per charge and 30 hours with the case',
        'IP54 on both the earbuds and the case',
        'Two microphones per earbud with AI Clear Voice Technology',
        'Bluetooth 5.3 with Dual Connection',
      ],
    },
    specSource:
      "Nothing's Ear (open) product page on the official Nothing storefront (checkout-us.nothing.tech/products/ear-open), read in December 2026",
    metaDescription:
      'Nothing Ear (open) specs: open-ear earbuds with a 14.2 mm driver, 8 hours per charge, 30 hours with the case, dual mics and IP54 on the buds and the case.',
    images: [
      '/product-images/nothing-ear-open-01.webp',
      '/product-images/nothing-ear-open-02.webp',
      '/product-images/nothing-ear-open-03.webp',
      '/product-images/nothing-ear-open-04.webp',
      '/product-images/nothing-ear-open-05.webp',
      '/product-images/nothing-ear-open-06.webp',
      '/product-images/nothing-ear-open-colour-blue.webp',
      '/product-images/nothing-ear-open-colour-white.webp',
    ],
    highlights: [
      { label: 'Driver', value: '14.2 mm' },
      { label: 'Battery', value: '8 h, 30 h with case' },
      { label: 'Design', value: 'Open-ear' },
      { label: 'Rating', value: 'IP54 buds and case' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Blue' },
          { label: 'White' },
        ],
        note: 'Nothing lists Blue and White for Ear (open).',
      },
    ],
    variantImages: {
      Default: '/product-images/nothing-ear-open-01.webp',
      Blue: '/product-images/nothing-ear-open-colour-blue.webp',
      White: '/product-images/nothing-ear-open-colour-white.webp',
    },
    keySpecs: [
      { label: 'Driver', value: '14.2 mm dynamic, titanium-coated PET diaphragm' },
      { label: 'Battery', value: '8 hours on the earbuds' },
      { label: 'With the case', value: '30 hours' },
      { label: 'Fast charge', value: '10 minutes for 2 hours' },
      { label: 'Bluetooth', value: 'Version 5.3 and LE' },
      { label: 'Codecs', value: 'AAC and SBC' },
      { label: 'Water resistance', value: 'IP54 earbuds and case' },
      { label: 'Weight', value: '8.1 g per earbud, 63.8 g case' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Nothing' },
      { label: 'Model', value: 'Ear (open)' },
      { label: 'Microphones', value: 'Two per earbud' },
      { label: 'Case thickness', value: '19 mm' },
      { label: 'In the box', value: 'Earbuds, charging case, USB-C cable and documentation' },
      { label: 'Noise cancellation', value: 'None — the design is open-ear' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '14.2 mm dynamic, titanium-coated PET diaphragm' },
          { label: 'Design', value: 'Open-ear, with Bass Enhance in the Nothing X app' },
          { label: 'Frequency response', value: 'Not stated on the product page' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '8 hours of music' },
          { label: 'With the case', value: '30 hours' },
          { label: 'Talk time', value: '6 hours on the earbuds, 24 hours with the case' },
          { label: 'Fast charge', value: '10 minutes for 2 hours of music' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3 and LE' },
          { label: 'Codecs', value: 'AAC and SBC' },
          { label: 'Multipoint', value: 'Two devices at once' },
          { label: 'Microphones', value: 'Two per earbud, with AI Clear Voice Technology' },
          { label: 'Water resistance', value: 'IP54 on the earbuds and on the case' },
          { label: 'Weight', value: '8.1 g per earbud, 63.8 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no noise cancellation: the earbuds sit outside the ear canal by design.',
          'AAC and SBC only, so no LDAC and no aptX.',
          'The product page does not state a frequency response, so this page does not either.',
        ],
      },
    ],
  },
  'technics-eah-az100': {
    slug: 'technics-eah-az100',
    displayName: 'Technics EAH-AZ100',
    status: 'available',
    product: {
      name: 'Technics EAH-AZ100',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Technics',
      buyUrl: 'https://link.amazon/A06Fy6ZAM',
      addedAt: '2026-12-08',
      description:
        'Technics’ flagship earbuds, built around a 10 mm magnetic fluid driver, with LDAC, Dolby Atmos with head tracking, Qi charging and multipoint to three devices.',
      features: [
        '10 mm magnetic fluid driver with an aluminium diaphragm',
        'LDAC, LC3 and Hi-Res Audio Wireless support',
        'Dolby Atmos with Dolby Head Tracking',
        'Multipoint to three devices, with 10 remembered',
        'Six microphones with Voice Focus AI for calls',
        'Qi wireless charging with 15 minutes giving 90 minutes',
      ],
    },
    specSource:
      "Technics' EAH-AZ100 product page on us.technics.com and the specification table on jp.technics.com, read in December 2026",
    metaDescription:
      'Technics EAH-AZ100 specs: a 10 mm magnetic fluid driver, LDAC and LC3, Dolby Atmos with head tracking, three-device multipoint, Qi charging and IPX4.',
    images: [
      '/product-images/technics-eah-az100-01.webp',
      '/product-images/technics-eah-az100-02.webp',
      '/product-images/technics-eah-az100-03.webp',
      '/product-images/technics-eah-az100-04.webp',
      '/product-images/technics-eah-az100-colour-silver.webp',
      '/product-images/technics-eah-az100-colour-champagne-gold.webp',
      '/product-images/technics-eah-az100-colour-midnight-blue.webp',
    ],
    highlights: [
      { label: 'Driver', value: '10 mm magnetic fluid' },
      { label: 'Battery', value: '10 h ANC on, 28 h total' },
      { label: 'Codecs', value: 'SBC, AAC, LDAC, LC3' },
      { label: 'Rating', value: 'IPX4 buds only' },
      { label: 'Charging', value: 'USB-C and Qi' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Silver' },
          { label: 'Champagne Gold' },
          { label: 'Midnight Blue' },
        ],
        note: 'Technics lists Silver, Black, Champagne Gold, Midnight Blue and Moonlight Lilac; the supplied photos cover Silver, Champagne Gold and Midnight Blue.',
      },
    ],
    variantImages: {
      Default: '/product-images/technics-eah-az100-01.webp',
      Silver: '/product-images/technics-eah-az100-colour-silver.webp',
      'Champagne Gold': '/product-images/technics-eah-az100-colour-champagne-gold.webp',
      'Midnight Blue': '/product-images/technics-eah-az100-colour-midnight-blue.webp',
    },
    keySpecs: [
      { label: 'Driver', value: '10 mm magnetic fluid driver with an aluminium diaphragm' },
      { label: 'Frequency response', value: '20 Hz to 40 kHz' },
      { label: 'Battery', value: '10 hours with noise cancelling on, 12 hours with it off' },
      { label: 'With the case', value: '28 hours with noise cancelling on' },
      { label: 'Quick charge', value: '15 minutes for 90 minutes' },
      { label: 'Codecs', value: 'SBC, AAC, LDAC and LC3' },
      { label: 'Water resistance', value: 'IPX4 on the earbuds' },
      { label: 'Weight', value: '5.9 g per earbud, 42 g case' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Technics' },
      { label: 'Model', value: 'EAH-AZ100' },
      { label: 'Microphones', value: 'Six' },
      { label: 'Charging', value: 'USB-C, or Qi wireless' },
      { label: 'In the box', value: 'Earbuds, charging case, USB charging cable and five ear-piece sizes (XS to L)' },
      { label: 'Colours the maker lists', value: 'Silver, Black, Champagne Gold, Midnight Blue and Moonlight Lilac' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '10 mm magnetic fluid driver with an aluminium diaphragm' },
          { label: 'Frequency response', value: '20 Hz to 40 kHz' },
          { label: 'Hi-Res', value: 'Hi-Res Audio Wireless over LDAC, up to 96 kHz / 990 kbps' },
          { label: 'Spatial audio', value: 'Dolby Atmos with Dolby Head Tracking' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'Adaptive Digital Hybrid Noise Cancelling' },
          { label: 'Ambient modes', value: 'Ambient and Attention modes' },
          { label: 'Microphones', value: 'Six, with Voice Focus AI for calls' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds (AAC)', value: '10 hours with noise cancelling on, 12 hours with it off' },
          { label: 'With the case', value: '28 hours with noise cancelling on, 29 hours off' },
          { label: 'With LDAC', value: '7 hours on the earbuds, 18 hours with the case' },
          { label: 'Quick charge', value: '15 minutes for 90 minutes' },
          { label: 'Charging', value: 'USB-C and Qi wireless' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Codecs', value: 'SBC, AAC, LDAC and LC3' },
          { label: 'Multipoint', value: 'Up to three devices at once, with 10 remembered' },
          { label: 'Water resistance', value: 'IPX4 earbuds; the case is not rated' },
          { label: 'Weight', value: '5.9 g per earbud, 42 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'LDAC is not available while three devices are connected.',
          'IPX4 covers splashes and sweat on the earbuds, and Technics states no rating for the case.',
          'Battery life with LDAC is shorter than the AAC figures: 7 hours on the earbuds instead of 10.',
        ],
      },
    ],
  },
  'jbl-live-beam-3': {
    slug: 'jbl-live-beam-3',
    displayName: 'JBL Live Beam 3',
    status: 'available',
    product: {
      name: 'JBL Live Beam 3',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'JBL',
      buyUrl: 'https://link.amazon/B07DkgPBo',
      addedAt: '2026-12-08',
      description:
        'JBL’s touchscreen-case earbuds: 10 mm drivers, True Adaptive Noise Cancelling, up to 12 hours per charge and 48 hours with the 1.45-inch Smart Charging Case.',
      features: [
        '10 mm dynamic drivers',
        '1.45-inch touchscreen Smart Charging Case',
        'True Adaptive Noise Cancelling with Ambient Aware and TalkThru',
        'Up to 12 hours per charge, 48 hours with the case',
        'IP55 earbuds and six beamforming microphones',
        'JBL Spatial Sound and Personi-Fi 3.0',
      ],
    },
    specSource:
      "JBL's Live Beam 3 product page on mm.jbl.com (Harman's regional JBL site; jbl.com returned a 403 to the reader) and its quick-start and specification sheets, read in December 2026",
    metaDescription:
      'JBL Live Beam 3 specs: 10 mm drivers, True Adaptive Noise Cancelling, a 1.45-inch touchscreen case, 12 hours per charge and 48 hours in total.',
    images: [
      '/product-images/jbl-live-beam-3-01.webp',
      '/product-images/jbl-live-beam-3-02.webp',
      '/product-images/jbl-live-beam-3-03.webp',
      '/product-images/jbl-live-beam-3-04.webp',
      '/product-images/jbl-live-beam-3-colour-black.webp',
      '/product-images/jbl-live-beam-3-colour-blue.webp',
      '/product-images/jbl-live-beam-3-colour-silver.webp',
      '/product-images/jbl-live-beam-3-colour-purple.webp',
    ],
    highlights: [
      { label: 'Driver', value: '10 mm' },
      { label: 'Battery', value: '12 h, 48 h total' },
      { label: 'Case', value: '1.45-inch touchscreen' },
      { label: 'Rating', value: 'IP55' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'Blue' },
          { label: 'Silver' },
          { label: 'Purple' },
        ],
        note: 'JBL lists Black, Blue, Silver and Purple for the Live Beam 3.',
      },
    ],
    variantImages: {
      Default: '/product-images/jbl-live-beam-3-01.webp',
      Black: '/product-images/jbl-live-beam-3-colour-black.webp',
      Blue: '/product-images/jbl-live-beam-3-colour-blue.webp',
      Silver: '/product-images/jbl-live-beam-3-colour-silver.webp',
      Purple: '/product-images/jbl-live-beam-3-colour-purple.webp',
    },
    keySpecs: [
      { label: 'Driver', value: '10 mm dynamic' },
      { label: 'Frequency response', value: '20 Hz to 40 kHz' },
      { label: 'Battery', value: '12 hours with ANC off, 10 hours with ANC on' },
      { label: 'With the case', value: '48 hours total' },
      { label: 'Fast charge', value: '10 minutes for 4 hours' },
      { label: 'Bluetooth', value: 'Version 5.3, multipoint' },
      { label: 'Microphones', value: 'Six beamforming' },
      { label: 'Water resistance', value: 'IP55' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'JBL' },
      { label: 'Model', value: 'Live Beam 3' },
      { label: 'Weight', value: '5 g per earbud, 72 g case' },
      { label: 'Charge time', value: '2 hours' },
      { label: 'In the box', value: 'Earbuds, charging case, three ear-tip sizes, USB-C cable and documentation' },
      { label: 'Codecs', value: 'Not listed on the product page; JBL markets Hi-Res Audio Wireless' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '10 mm dynamic' },
          { label: 'Frequency response', value: '20 Hz to 40 kHz' },
          { label: 'Spatial audio', value: 'JBL Spatial Sound' },
          { label: 'Personalisation', value: 'Personi-Fi 3.0 hearing profile' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'True Adaptive Noise Cancelling, with four noise-sensing microphones' },
          { label: 'Ambient modes', value: 'Ambient Aware and TalkThru' },
          { label: 'Microphones', value: 'Six beamforming' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '12 hours with ANC off, 10 hours with ANC on' },
          { label: 'With the case', value: '48 hours total' },
          { label: 'Charge time', value: '2 hours' },
          { label: 'Fast charge', value: '10 minutes for 4 hours' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3 on the earbuds' },
          { label: 'Multipoint', value: 'Yes' },
          { label: 'Water resistance', value: 'IP55' },
          { label: 'Weight', value: '5 g per earbud, 72 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The product page does not list codecs, so this page names none; JBL markets the pair as Hi-Res Audio Wireless capable.',
          'The touchscreen and its controls live in the case, not in the earbuds.',
          'The 48-hour figure is with noise cancellation off.',
        ],
      },
    ],
  },
  'nothing-ear-2024': {
    slug: 'nothing-ear-2024',
    displayName: 'Nothing Ear (2024)',
    status: 'available',
    product: {
      name: 'Nothing Ear (2024)',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Nothing',
      buyUrl: 'https://link.amazon/B0bk61mzi',
      addedAt: '2026-12-08',
      description:
        'The second-generation Nothing Ear: an 11 mm ceramic-diaphragm driver, noise cancellation to 45 dB, LDAC and LHDC 5.0, and 40.5 hours of playback with the case.',
      features: [
        '11 mm dynamic driver with a ceramic diaphragm',
        'Noise cancellation to 45 dB, with Smart ANC, Adaptive ANC and Transparency',
        'LDAC and LHDC 5.0 for 24-bit Hi-Res audio',
        'Up to 8.5 hours per charge and 40.5 hours with the case',
        'IP54 earbuds with three microphones per bud',
        'Dual Connection to two devices at once',
      ],
    },
    specSource:
      "Nothing's Ear product page on the official Nothing storefront (checkout-us.nothing.tech, the same specification block as nothing.tech/products/ear), read in December 2026",
    metaTitle: 'Nothing Ear (2024) Specs: 45 dB ANC, LDAC & 40.5h Battery',
    metaDescription:
      'Nothing Ear (2024) specs: 11 mm ceramic-diaphragm driver, up to 45 dB noise cancellation, LDAC and LHDC 5.0, IP54 earbuds and 40.5 hours with the case.',
    images: [
      '/product-images/nothing-ear-2024-01.webp',
      '/product-images/nothing-ear-2024-02.webp',
      '/product-images/nothing-ear-2024-colour-black.webp',
      '/product-images/nothing-ear-2024-colour-white.webp',
    ],
    highlights: [
      { label: 'Driver', value: '11 mm ceramic' },
      { label: 'ANC', value: 'Up to 45 dB' },
      { label: 'Battery', value: '8.5 h, 40.5 h total' },
      { label: 'Codecs', value: 'LDAC and LHDC 5.0' },
      { label: 'Rating', value: 'IP54 buds' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'White' },
        ],
        note: 'Nothing lists Black and White.',
      },
    ],
    variantImages: {
      Default: '/product-images/nothing-ear-2024-01.webp',
      Black: '/product-images/nothing-ear-2024-colour-black.webp',
      White: '/product-images/nothing-ear-2024-colour-white.webp',
    },
    keySpecs: [
      { label: 'Driver', value: '11 mm dynamic, ceramic diaphragm' },
      { label: 'Noise cancellation', value: 'Up to 45 dB' },
      { label: 'Battery', value: '8.5 hours with ANC off, 5.2 hours with ANC on' },
      { label: 'With the case', value: '40.5 hours with ANC off, 24 hours with ANC on' },
      { label: 'Fast charge', value: '10 minutes for 10 hours with the case' },
      { label: 'Codecs', value: 'AAC, SBC, LDAC and LHDC 5.0' },
      { label: 'Water resistance', value: 'IP54 earbuds, IP55 case' },
      { label: 'Bluetooth', value: 'Version 5.3, two devices at once' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Nothing' },
      { label: 'Model', value: 'Ear (2024)' },
      { label: 'Weight', value: '4.62 g per earbud, 51.9 g case' },
      { label: 'Microphones', value: 'Three per earbud' },
      { label: 'Charge time', value: '80 minutes for the buds, 90 minutes for the case' },
      { label: 'In the box', value: 'Earbuds, charging case, three ear-tip sizes, USB-C cable and documentation' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '11 mm dynamic with a ceramic diaphragm' },
          { label: 'Hi-Res', value: '24-bit audio over LDAC and LHDC 5.0' },
          { label: 'Equaliser', value: 'Advanced Equaliser with an 8-band EQ and a Personal Sound Profile' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'Up to 45 dB, with Smart ANC and Adaptive ANC' },
          { label: 'Transparency', value: 'Yes' },
          { label: 'Microphones', value: 'Three per earbud' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '8.5 hours with ANC off, 5.2 hours with ANC on' },
          { label: 'With the case', value: '40.5 hours with ANC off, 24 hours with ANC on' },
          { label: 'Talk time', value: '5 hours on the earbuds, 23 hours with the case' },
          { label: 'Fast charge', value: '10 minutes for 10 hours with the case' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Codecs', value: 'AAC, SBC, LDAC and LHDC 5.0' },
          { label: 'Multipoint', value: 'Two devices at once' },
          { label: 'Water resistance', value: 'IP54 earbuds, IP55 case' },
          { label: 'Weight', value: '4.62 g per earbud, 51.9 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'LDAC and LHDC need a compatible source; an iPhone uses AAC.',
          'There is no aptX support.',
          'The 40.5-hour figure is with noise cancellation off.',
        ],
      },
    ],
  },
  'jabra-elite-10-gen-2': {
    slug: 'jabra-elite-10-gen-2',
    displayName: 'Jabra Elite 10 Gen 2',
    status: 'available',
    product: {
      name: 'Jabra Elite 10 Gen 2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Jabra',
      buyUrl: 'https://link.amazon/B0bpQ6O8X',
      addedAt: '2026-12-08',
      description:
        'Semi-open earbuds with 10 mm speakers, Jabra Advanced ANC, Dolby Atmos with head tracking and a smart charging case that also works as a USB-C and 3.5 mm audio transmitter.',
      features: [
        '10 mm speakers in a semi-open design',
        'Jabra Advanced ANC with Natural HearThrough',
        'Dolby Atmos with Dolby Head Tracking',
        'Up to 8 hours per charge and 36 hours with the case, or 6 and 27 hours with ANC on',
        'IP57 earbuds and six microphones',
        'Latest-generation LE Audio with LC3 through the smart case',
      ],
    },
    specSource:
      "Jabra's Elite 10 Gen 2 technical specification sheet on jabra.com (RevA, published May 2024), read in December 2026",
    metaDescription:
      'Jabra Elite 10 Gen 2 specs: 10 mm speakers, Advanced ANC, Dolby Atmos with head tracking, IP57, six microphones and up to 36 hours with the smart case.',
    images: [
      '/product-images/jabra-elite-10-gen-2-01.webp',
      '/product-images/jabra-elite-10-gen-2-02.webp',
      '/product-images/jabra-elite-10-gen-2-03.webp',
      '/product-images/jabra-elite-10-gen-2-04.webp',
      '/product-images/jabra-elite-10-gen-2-colour-titanium-black.webp',
      '/product-images/jabra-elite-10-gen-2-colour-gloss-black.webp',
      '/product-images/jabra-elite-10-gen-2-colour-cocoa.webp',
      '/product-images/jabra-elite-10-gen-2-colour-soft-white.webp',
      '/product-images/jabra-elite-10-gen-2-colour-denim.webp',
    ],
    highlights: [
      { label: 'Driver', value: '10 mm' },
      { label: 'Battery', value: '6 h ANC on, 27 h with case' },
      { label: 'Rating', value: 'IP57' },
      { label: 'Bluetooth', value: 'Version 5.3' },
      { label: 'Weight', value: '5.5 g per bud' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Titanium Black' },
          { label: 'Gloss Black' },
          { label: 'Cocoa' },
          { label: 'Soft White' },
          { label: 'Denim' },
        ],
        note: 'Jabra lists Titanium Black, Gloss Black, Cocoa, Soft White and Denim.',
      },
    ],
    variantImages: {
      Default: '/product-images/jabra-elite-10-gen-2-01.webp',
      'Titanium Black': '/product-images/jabra-elite-10-gen-2-colour-titanium-black.webp',
      'Gloss Black': '/product-images/jabra-elite-10-gen-2-colour-gloss-black.webp',
      Cocoa: '/product-images/jabra-elite-10-gen-2-colour-cocoa.webp',
      'Soft White': '/product-images/jabra-elite-10-gen-2-colour-soft-white.webp',
      Denim: '/product-images/jabra-elite-10-gen-2-colour-denim.webp',
    },
    keySpecs: [
      { label: 'Speakers', value: '10 mm' },
      { label: 'Frequency response', value: '20 Hz to 20 kHz' },
      { label: 'Battery', value: '8 hours (ANC off), 6 hours (ANC on)' },
      { label: 'With the case', value: '36 hours (ANC off), 27 hours (ANC on)' },
      { label: 'Fast charge', value: '5 minutes for 1 hour' },
      { label: 'Bluetooth', value: 'Version 5.3, AAC and SBC, LE Audio and LC3 via the case' },
      { label: 'Microphones', value: 'Six' },
      { label: 'Water resistance', value: 'IP57 on the earbuds' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Jabra' },
      { label: 'Model', value: 'Elite 10 Gen 2' },
      { label: 'Weight', value: '5.5 g per earbud, 46.6 g case' },
      { label: 'Charge time', value: 'Up to 3 hours' },
      { label: 'Pairing', value: 'Up to 10 devices remembered, two connected at once' },
      { label: 'In the box', value: 'Earbuds, charging case, USB-C to USB-C and 3.5 mm cable, four EarGel sizes and a warranty leaflet' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Speakers', value: '10 mm' },
          { label: 'Frequency response', value: '20 Hz to 20 kHz' },
          { label: 'Spatial audio', value: 'Dolby Atmos with Dolby Head Tracking' },
          { label: 'Fit', value: 'Semi-open design' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'Jabra Advanced ANC' },
          { label: 'Hear-through', value: 'Natural HearThrough' },
          { label: 'Microphones', value: 'Six' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '8 hours with ANC off, 6 hours with ANC on' },
          { label: 'With the case', value: '36 hours with ANC off, 27 hours with ANC on' },
          { label: 'Charge time', value: 'Up to 3 hours' },
          { label: 'Fast charge', value: '5 minutes for 1 hour' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Codecs', value: 'AAC and SBC; LE Audio and LC3 through the smart case' },
          { label: 'Multipoint', value: 'Yes, with up to 10 paired devices' },
          { label: 'Water resistance', value: 'IP57 earbuds; Jabra does not state a rating for the case' },
          { label: 'Weight', value: '5.5 g per earbud, 46.6 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no LDAC or aptX: the codec list is AAC and SBC, with LC3 available only through the smart case.',
          'Dolby Atmos audio from any source depends on the smart case acting as a transmitter, not on the earbuds alone.',
          'Jabra states no water-resistance rating for the charging case.',
        ],
      },
    ],
  },
  'jabra-elite-8-active-gen-2': {
    slug: 'jabra-elite-8-active-gen-2',
    displayName: 'Jabra Elite 8 Active Gen 2',
    status: 'available',
    product: {
      name: 'Jabra Elite 8 Active Gen 2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Jabra',
      buyUrl: 'https://link.amazon/B044Cg3Ll',
      addedAt: '2026-12-08',
      description:
        'Rugged workout earbuds with 6 mm speakers, adaptive hybrid noise cancellation, an IP68 rating on the buds and a MIL-STD-810H claim, plus up to 32 hours of playback with the case and ANC on.',
      features: [
        '6 mm speakers with Adaptive Hybrid ANC and HearThrough',
        'IP68 earbuds and a MIL-STD-810H durability claim',
        'Up to 14 hours per charge, or 56 hours with the case and ANC off',
        'ShakeGrip coating to keep the buds in during exercise',
        'Six microphones and multipoint pairing',
      ],
    },
    specSource:
      "Jabra's Elite 8 Active Gen 2 technical specification sheet on jabra.com (RevA, published May 2024), read in December 2026",
    metaDescription:
      'Jabra Elite 8 Active Gen 2 specs: 6 mm speakers, adaptive hybrid ANC, IP68 buds, MIL-STD-810H, 14 hours per charge and 56 hours with the case.',
    images: [
      '/product-images/jabra-elite-8-active-gen-2-01.webp',
      '/product-images/jabra-elite-8-active-gen-2-02.webp',
      '/product-images/jabra-elite-8-active-gen-2-03.webp',
      '/product-images/jabra-elite-8-active-gen-2-04.webp',
      '/product-images/jabra-elite-8-active-gen-2-colour-black.webp',
      '/product-images/jabra-elite-8-active-gen-2-colour-navy.webp',
      '/product-images/jabra-elite-8-active-gen-2-colour-coral.webp',
      '/product-images/jabra-elite-8-active-gen-2-colour-olive.webp',
    ],
    highlights: [
      { label: 'Driver', value: '6 mm' },
      { label: 'Battery', value: '14 h, 56 h with case' },
      { label: 'Rating', value: 'IP68 buds, IP54 case' },
      { label: 'Durability', value: 'MIL-STD-810H' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'Navy' },
          { label: 'Coral' },
          { label: 'Olive' },
        ],
        note: 'Jabra lists Black, Navy, Coral and Olive.',
      },
    ],
    variantImages: {
      Default: '/product-images/jabra-elite-8-active-gen-2-01.webp',
      Black: '/product-images/jabra-elite-8-active-gen-2-colour-black.webp',
      Navy: '/product-images/jabra-elite-8-active-gen-2-colour-navy.webp',
      Coral: '/product-images/jabra-elite-8-active-gen-2-colour-coral.webp',
      Olive: '/product-images/jabra-elite-8-active-gen-2-colour-olive.webp',
    },
    keySpecs: [
      { label: 'Speakers', value: '6 mm' },
      { label: 'Frequency response', value: '20 Hz to 20 kHz' },
      { label: 'Battery', value: '14 hours (ANC off), 8 hours (ANC on)' },
      { label: 'With the case', value: '56 hours (ANC off), 32 hours (ANC on)' },
      { label: 'Fast charge', value: '5 minutes for 1 hour' },
      { label: 'Bluetooth', value: 'Version 5.3, AAC and SBC' },
      { label: 'Water resistance', value: 'IP68 earbuds, IP54 case' },
      { label: 'Durability', value: 'MIL-STD-810H' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Jabra' },
      { label: 'Model', value: 'Elite 8 Active Gen 2' },
      { label: 'Weight', value: '5 g per earbud, 47.5 g case' },
      { label: 'Charge time', value: '3 hours' },
      { label: 'Microphones', value: 'Six' },
      { label: 'In the box', value: 'Earbuds, charging case, USB-C and 3.5 mm cable, three EarGel sizes and a warranty leaflet' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Speakers', value: '6 mm' },
          { label: 'Frequency response', value: '20 Hz to 20 kHz' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'Adaptive Hybrid ANC' },
          { label: 'Hear-through', value: 'HearThrough' },
          { label: 'Microphones', value: 'Six' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '14 hours with ANC off, 8 hours with ANC on' },
          { label: 'With the case', value: '56 hours with ANC off, 32 hours with ANC on' },
          { label: 'Charge time', value: '3 hours' },
          { label: 'Fast charge', value: '5 minutes for 1 hour' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Codecs', value: 'AAC and SBC; LC3 through the smart case' },
          { label: 'Multipoint', value: 'Yes' },
          { label: 'Water resistance', value: 'IP68 earbuds, IP54 case' },
          { label: 'Durability', value: 'MIL-STD-810H' },
          { label: 'Weight', value: '5 g per earbud, 47.5 g case' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The case is IP54, so it is splash-resistant rather than safe to submerge.',
          'There is no LDAC or aptX; the earbud codecs are AAC and SBC.',
          'The 6 mm speakers are smaller than the 10 mm units in the Elite 10 Gen 2.',
        ],
      },
    ],
  },
  'jbl-tour-pro-3': {
    slug: 'jbl-tour-pro-3',
    displayName: 'JBL Tour Pro 3',
    status: 'available',
    product: {
      name: 'JBL Tour Pro 3',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'JBL',
      buyUrl: 'https://link.amazon/A09kJ3enA',
      addedAt: '2026-12-08',
      description:
        'JBL’s flagship earbuds pair a 10.2 mm dynamic driver with a balanced armature, put a 1.57-inch touchscreen on the case, and support LDAC and Auracast through that case.',
      features: [
        '10.2 mm dynamic driver plus a balanced armature',
        '1.57-inch touchscreen Smart Charging Case that also works as a USB-C and 3.5 mm transmitter',
        'True Adaptive Noise Cancelling 2.0 with Smart Ambient',
        'LDAC and Hi-Res Audio Wireless support',
        'Up to 44 hours of total playback, or 8 hours with ANC on',
        'Auracast support through the case',
      ],
    },
    specSource:
      "JBL's Tour Pro 3 product page on jbl.com.tw (Harman's regional JBL site; jbl.com returned a 403 to the reader), read in December 2026",
    metaDescription:
      'JBL Tour Pro 3 specs: a 10.2 mm dynamic driver plus balanced armature, LDAC, Auracast, a touchscreen case and 44 hours total playback with 6 microphones.',
    images: [
      '/product-images/jbl-tour-pro-3-01.webp',
      '/product-images/jbl-tour-pro-3-02.webp',
      '/product-images/jbl-tour-pro-3-03.webp',
      '/product-images/jbl-tour-pro-3-04.webp',
      '/product-images/jbl-tour-pro-3-05.webp',
      '/product-images/jbl-tour-pro-3-colour-black.webp',
      '/product-images/jbl-tour-pro-3-colour-latte.webp',
    ],
    highlights: [
      { label: 'Drivers', value: '10.2 mm + armature' },
      { label: 'Battery', value: '8 h ANC on, 44 h total' },
      { label: 'Codec', value: 'LDAC and SBC/AAC' },
      { label: 'Case', value: '1.57-inch touchscreen' },
      { label: 'Rating', value: 'IP55' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'Latte' },
        ],
        note: 'JBL lists Black and Latte for the Tour Pro 3.',
      },
    ],
    variantImages: {
      Default: '/product-images/jbl-tour-pro-3-01.webp',
      Black: '/product-images/jbl-tour-pro-3-colour-black.webp',
      Latte: '/product-images/jbl-tour-pro-3-colour-latte.webp',
    },
    keySpecs: [
      { label: 'Drivers', value: '10.2 mm dynamic driver plus a 5.1 by 2.8 mm balanced armature' },
      { label: 'Frequency response', value: '20 Hz to 40 kHz' },
      { label: 'Battery', value: '11 hours with ANC off, 8 hours with ANC on' },
      { label: 'Total playback', value: '44 hours with the case' },
      { label: 'Fast charge', value: '10 minutes for 3 hours' },
      { label: 'Codecs', value: 'LDAC, AAC and SBC; LE Audio' },
      { label: 'Water resistance', value: 'IP55' },
      { label: 'Weight', value: '5.6 g per earbud, 71.8 g case' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'JBL' },
      { label: 'Model', value: 'Tour Pro 3' },
      { label: 'Microphones', value: 'Six' },
      { label: 'Charge time', value: '2 hours' },
      { label: 'In the box', value: 'Earbuds, Smart Charging Case, USB-C to USB-C cable, USB-C to 3.5 mm cable, five ear-tip sizes and foam tips' },
      { label: 'Spatial audio', value: 'JBL Spatial 360 with head tracking' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Drivers', value: '10.2 mm dynamic driver plus a 5.1 by 2.8 mm balanced armature' },
          { label: 'Frequency response', value: '20 Hz to 40 kHz' },
          { label: 'Spatial audio', value: 'JBL Spatial 360 with head tracking' },
          { label: 'Hi-Res', value: 'Hi-Res Audio Wireless over LDAC' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'True Adaptive Noise Cancelling 2.0' },
          { label: 'Ambient modes', value: 'Smart Ambient with TalkThru' },
          { label: 'Microphones', value: 'Six' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Earbuds', value: '11 hours with ANC off, 8 hours with ANC on' },
          { label: 'With the case', value: '44 hours total' },
          { label: 'Charge time', value: '2 hours' },
          { label: 'Fast charge', value: '10 minutes for 3 hours' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3, with LE Audio' },
          { label: 'Codecs', value: 'LDAC, AAC and SBC' },
          { label: 'Multipoint', value: 'Yes' },
          { label: 'Auracast', value: 'Through the Smart Charging Case' },
          { label: 'Water resistance', value: 'IP55' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The touchscreen, the Auracast transmitter and the USB-C to 3.5 mm audio input all live in the case, not the earbuds.',
          'IP55 covers dust and splashes rather than immersion.',
          'LDAC needs a compatible source; an iPhone falls back to AAC.',
        ],
      },
    ],
  },
  'shokz-openrun-pro-2': {
    slug: 'shokz-openrun-pro-2',
    displayName: 'Shokz OpenRun Pro 2',
    status: 'available',
    product: {
      name: 'Shokz OpenRun Pro 2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Shokz',
      buyUrl: 'https://link.amazon/B0aGdJsPl',
      addedAt: '2026-12-08',
      description:
        'A bone-conduction sports headphone that adds a second, air-conduction driver — Shokz calls the pair DualPitch — and runs for up to 12 hours on a charge at 30.3 g.',
      features: [
        'DualPitch design: a bone-conduction driver plus a decoupled air-conduction driver',
        'Up to 12 hours of playback, with 5 minutes of charging giving 2.5 hours',
        '20 Hz to 20 kHz frequency response',
        'Bluetooth 5.3 with multipoint to two devices',
        'IP55 rated, with two wind-resistant microphones for calls',
        'A Classic EQ mode that uses the bone-conduction driver alone',
      ],
    },
    specSource:
      "Shokz's OpenRun Pro 2 product page on shokz.com and its published specification sheet, read in December 2026",
    metaDescription:
      'Shokz OpenRun Pro 2 specs: DualPitch bone-conduction and air-conduction drivers, 12 hours playback, 30.3 g, IP55, Bluetooth 5.3 and no noise cancellation.',
    images: [
      '/product-images/shokz-openrun-pro-2-01.webp',
      '/product-images/shokz-openrun-pro-2-02.webp',
      '/product-images/shokz-openrun-pro-2-03.webp',
      '/product-images/shokz-openrun-pro-2-04.webp',
      '/product-images/shokz-openrun-pro-2-05.webp',
      '/product-images/shokz-openrun-pro-2-colour-black.webp',
      '/product-images/shokz-openrun-pro-2-colour-lunar-white.webp',
      '/product-images/shokz-openrun-pro-2-colour-orange.webp',
      '/product-images/shokz-openrun-pro-2-colour-silver.webp',
      '/product-images/shokz-openrun-pro-2-colour-sky-blue.webp',
    ],
    highlights: [
      { label: 'Design', value: 'Bone + air conduction' },
      { label: 'Playback', value: 'Up to 12 h' },
      { label: 'Weight', value: '30.3 g' },
      { label: 'Rating', value: 'IP55' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'Lunar White' },
          { label: 'Orange' },
          { label: 'Silver' },
          { label: 'Sky Blue' },
        ],
        note: 'Shokz lists Black, Silver, Orange, Blue and Lunar White; the supplied photos also include a sky-blue finish.',
      },
    ],
    variantImages: {
      Default: '/product-images/shokz-openrun-pro-2-01.webp',
      Black: '/product-images/shokz-openrun-pro-2-colour-black.webp',
      'Lunar White': '/product-images/shokz-openrun-pro-2-colour-lunar-white.webp',
      Orange: '/product-images/shokz-openrun-pro-2-colour-orange.webp',
      Silver: '/product-images/shokz-openrun-pro-2-colour-silver.webp',
      'Sky Blue': '/product-images/shokz-openrun-pro-2-colour-sky-blue.webp',
    },
    keySpecs: [
      { label: 'Design', value: 'Open-ear, bone conduction with an air-conduction driver' },
      { label: 'Frequency response', value: '20 Hz to 20 kHz' },
      { label: 'Weight', value: '30.3 g, plus or minus 0.5 g' },
      { label: 'Playback', value: 'Up to 12 hours' },
      { label: 'Charge time', value: '60 minutes, or 5 minutes for 2.5 hours' },
      { label: 'Bluetooth', value: 'Version 5.3, multipoint to two devices' },
      { label: 'Codec', value: 'SBC' },
      { label: 'Water resistance', value: 'IP55' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Shokz' },
      { label: 'Model', value: 'OpenRun Pro 2 (S820, with an S821 Mini version)' },
      { label: 'Microphones', value: 'Two wind-resistant, noise-cancelling microphones' },
      { label: 'In the box', value: 'Headphone, carrying case, USB-C cable, user guide and warranty card' },
      { label: 'Noise cancellation', value: 'None — open-ear by design' },
      { label: 'Colours the maker lists', value: 'Black, Silver, Orange, Blue and Lunar White' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Design', value: 'Open-ear, worn over the ear bone' },
          { label: 'Drivers', value: 'Bone-conduction driver plus a decoupled air-conduction driver (DualPitch)' },
          { label: 'Frequency response', value: '20 Hz to 20 kHz' },
          { label: 'EQ modes', value: 'Includes a Classic mode that uses the bone-conduction driver alone' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Playback', value: 'Up to 12 hours' },
          { label: 'Charge time', value: '60 minutes' },
          { label: 'Quick charge', value: '5 minutes for 2.5 hours of music' },
          { label: 'Charging port', value: 'USB-C' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Codec', value: 'SBC' },
          { label: 'Multipoint', value: 'Two devices at once' },
          { label: 'Microphones', value: 'Two, wind-resistant' },
          { label: 'Water resistance', value: 'IP55' },
          { label: 'Weight', value: '30.3 g, plus or minus 0.5 g' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no active noise cancellation and no transparency mode: the open design leaves the ears uncovered.',
          'IP55 covers sweat and rain, not swimming or showering.',
          'The codec list is SBC only, so there is no aptX or LDAC.',
        ],
      },
    ],
  },
  'shokz-openfit-2': {
    slug: 'shokz-openfit-2',
    displayName: 'Shokz OpenFit 2',
    status: 'available',
    product: {
      name: 'Shokz OpenFit 2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Shokz',
      buyUrl: 'https://link.amazon/B09ySmCZ3',
      addedAt: '2026-12-08',
      description:
        'Open-ear true wireless earbuds that hook over the ear instead of sitting in the canal, with an 11 by 21 mm low-frequency driver, a separate high-frequency unit and 48 hours of total playback with the case.',
      features: [
        'DualBoost design: an 11 by 21 mm dynamic low-frequency driver plus an independent high-frequency unit',
        'Up to 11 hours per charge and 48 hours with the charging case',
        'IP55 earbuds with physical buttons on each bud',
        'Bluetooth 5.4 with multipoint',
        '9.4 g per earbud, so nothing sits in the ear canal',
      ],
    },
    specSource:
      "Shokz's OpenFit 2 product page on shokz.com and its published specification sheet, read in December 2026",
    metaDescription:
      'Shokz OpenFit 2 specs: open-ear earbuds with an 11 by 21 mm driver, 11 hours per charge, 48 hours with the case, IP55 and Bluetooth 5.4 multipoint.',
    images: [
      '/product-images/shokz-openfit-2-01.webp',
      '/product-images/shokz-openfit-2-02.webp',
      '/product-images/shokz-openfit-2-03.webp',
      '/product-images/shokz-openfit-2-04.webp',
      '/product-images/shokz-openfit-2-colour-black.webp',
      '/product-images/shokz-openfit-2-colour-beige.webp',
    ],
    highlights: [
      { label: 'Design', value: 'Open-ear' },
      { label: 'Battery', value: '11 h, 48 h with case' },
      { label: 'Weight', value: '9.4 g per bud' },
      { label: 'Rating', value: 'IP55' },
      { label: 'Bluetooth', value: 'Version 5.4' },
    ],
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'Beige' },
        ],
        note: 'Shokz lists Black and Beige for OpenFit 2.',
      },
    ],
    variantImages: {
      Default: '/product-images/shokz-openfit-2-01.webp',
      Black: '/product-images/shokz-openfit-2-colour-black.webp',
      Beige: '/product-images/shokz-openfit-2-colour-beige.webp',
    },
    keySpecs: [
      { label: 'Design', value: 'Open-ear true wireless, hook over the ear' },
      { label: 'Driver', value: '11 by 21 mm dynamic low-frequency driver plus an independent high-frequency unit' },
      { label: 'Battery', value: 'Up to 11 hours, 48 hours with the case' },
      { label: 'Charge time', value: '60 minutes with the buds in the case' },
      { label: 'Quick charge', value: '10 minutes for 2 hours' },
      { label: 'Bluetooth', value: 'Version 5.4, multipoint' },
      { label: 'Weight', value: '9.4 g per earbud, 53 g case' },
      { label: 'Water resistance', value: 'IP55 earbuds' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Shokz' },
      { label: 'Model', value: 'OpenFit 2 (T920)' },
      { label: 'Microphones', value: 'Two per earbud' },
      { label: 'Controls', value: 'Physical multifunction buttons on each earbud' },
      { label: 'In the box', value: 'Earbuds, charging case, USB-C cable, user guide and warranty card' },
      { label: 'Noise cancellation', value: 'None — the open design is meant to leave the canal clear' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Design', value: 'Open-ear, hook over the ear' },
          { label: 'Driver', value: '11 by 21 mm dynamic low-frequency driver plus an independent high-frequency unit (DualBoost)' },
          { label: 'Frequency response', value: 'Not stated on the product page' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Playback', value: 'Up to 11 hours on the earbuds' },
          { label: 'With the case', value: 'Up to 48 hours' },
          { label: 'Charge time', value: '60 minutes with the buds in the case; 100 minutes for the empty case' },
          { label: 'Quick charge', value: '10 minutes for 2 hours' },
        ],
      },
      {
        group: 'Connectivity and build',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.4' },
          { label: 'Codecs', value: 'SBC and AAC per Shokz’s regional spec sheet' },
          { label: 'Multipoint', value: 'Yes' },
          { label: 'Weight', value: '9.4 g per earbud, 53 g case' },
          { label: 'Water resistance', value: 'IP55 earbuds; the case is not rated waterproof' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no active noise cancellation and no transparency mode.',
          'The charging case is not waterproof, even though the earbuds are IP55.',
          'The US product page does not list codecs, so the SBC and AAC line comes from Shokz’s regional spec sheet.',
          'Dolby Audio and wireless charging belong to the OpenFit 2+, not this model.',
        ],
      },
    ],
  },
  'sennheiser-momentum-4-wireless': {
    slug: 'sennheiser-momentum-4-wireless',
    displayName: 'Sennheiser MOMENTUM 4 Wireless',
    status: 'available',
    product: {
      name: 'Sennheiser MOMENTUM 4 Wireless',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Sennheiser',
      buyUrl: 'https://link.amazon/B0btlg0R6',
      addedAt: '2026-12-08',
      description:
        'Sennheiser’s over-ear travel headphone: a 42 mm transducer system, adaptive noise cancellation with a Transparency mode, up to 60 hours of playback and aptX Adaptive on compatible sources.',
      features: [
        '42 mm dynamic transducer system',
        'Adaptive Noise Cancellation with a Transparency mode',
        'Up to 60 hours of playback with noise cancellation on',
        'Five-minute quick charge for up to four hours of listening',
        'aptX Adaptive support on compatible sources',
        'Wired listening with the included 3.5 mm and 2.5 mm audio cable',
      ],
    },
    // The generated "{displayName} Specs & Buying Guide" pattern runs past 60
    // characters on this model's long name, so the title is written by hand.
    metaTitle: 'Sennheiser MOMENTUM 4 Wireless: Specs, Features & Guide',
    specSource:
      "Sennheiser's MOMENTUM 4 Wireless product page on global.sennheiser-hearing.com, read in December 2026",
    metaDescription:
      'Sennheiser MOMENTUM 4 Wireless specs: 42 mm transducers, adaptive noise cancellation, up to 60 hours of playback, aptX Adaptive and wired listening.',
    images: [
      '/product-images/sennheiser-momentum-4-wireless-01.webp',
      '/product-images/sennheiser-momentum-4-wireless-02.webp',
      '/product-images/sennheiser-momentum-4-wireless-03.webp',
      '/product-images/sennheiser-momentum-4-wireless-04.webp',
      '/product-images/sennheiser-momentum-4-wireless-05.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-black.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-white.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-graphite.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-brown.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-teal.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-copper.webp',
      '/product-images/sennheiser-momentum-4-wireless-colour-denim.webp',
    ],
    highlights: [
      { label: 'Driver', value: '42 mm' },
      { label: 'Playback', value: 'Up to 60 h' },
      { label: 'Codecs', value: 'SBC, AAC, aptX, aptX Adaptive' },
      { label: 'Bluetooth', value: 'Version 5.2' },
      { label: 'Impedance', value: '470 Ω active' },
    ],
    // The maker lists five colours. Copper and Denim appear in the supplied
    // image set but are not among them, so they stay in the gallery without a
    // chip rather than being presented as current colourways.
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Black' },
          { label: 'White' },
          { label: 'Graphite' },
          { label: 'Brown' },
          { label: 'Teal' },
        ],
        note: 'Sennheiser lists Black, White, Graphite, Brown and Teal. The supplied photos also include a copper and a denim finish, which are shown in the gallery rather than offered here as a stated colourway.',
      },
    ],
    variantImages: {
      Default: '/product-images/sennheiser-momentum-4-wireless-01.webp',
      Black: '/product-images/sennheiser-momentum-4-wireless-colour-black.webp',
      White: '/product-images/sennheiser-momentum-4-wireless-colour-white.webp',
      Graphite: '/product-images/sennheiser-momentum-4-wireless-colour-graphite.webp',
      Brown: '/product-images/sennheiser-momentum-4-wireless-colour-brown.webp',
      Teal: '/product-images/sennheiser-momentum-4-wireless-colour-teal.webp',
    },
    keySpecs: [
      { label: 'Driver', value: '42 mm dynamic transducer' },
      { label: 'Frequency response', value: '6 Hz to 22 kHz' },
      { label: 'Impedance', value: '470 Ω active, 60 Ω passive' },
      { label: 'Sensitivity', value: '106 dB SPL (1 kHz / 0 dB FS)' },
      { label: 'Playback', value: 'Up to 60 hours with noise cancellation on' },
      { label: 'Codecs', value: 'SBC, AAC, aptX, aptX Adaptive' },
      { label: 'Bluetooth', value: 'Version 5.2, class 1' },
      { label: 'Wired listening', value: '3.5 mm and 2.5 mm audio cable included' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Sennheiser' },
      { label: 'Model', value: 'MOMENTUM 4 Wireless' },
      { label: 'Microphones', value: 'MEMS, 50 Hz to 10 kHz, two per side with beamforming' },
      { label: 'Charge time', value: 'Around 2 hours over USB-C' },
      { label: 'Quick charge', value: '5 minutes for up to 4 hours of playback' },
      { label: 'In the box', value: 'Headphones, carry case, USB-C cable, 3.5/2.5 mm audio cable and airplane adapter' },
      { label: 'Colours the maker lists', value: 'Black, White, Graphite, Brown and Teal' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '42 mm dynamic transducer' },
          { label: 'Acoustic design', value: 'Closed, over-ear' },
          { label: 'Frequency response', value: '6 Hz to 22 kHz' },
          { label: 'Impedance', value: '470 Ω active, 60 Ω passive' },
          { label: 'Sensitivity', value: '106 dB SPL (1 kHz / 0 dB FS)' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          { label: 'Noise cancellation', value: 'Hybrid adaptive noise cancellation' },
          { label: 'Transparency mode', value: 'Yes' },
          { label: 'Microphones', value: 'MEMS, 50 Hz to 10 kHz, two per side, beamforming for calls' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Playback', value: 'Up to 60 hours with noise cancellation on, at mid volume on an iPhone' },
          { label: 'Charge time', value: 'Around 2 hours over USB-C' },
          { label: 'Quick charge', value: '5 minutes for up to 4 hours of playback' },
          { label: 'Charging port', value: 'USB-C' },
        ],
      },
      {
        group: 'Connectivity',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.2, class 1' },
          { label: 'Bluetooth profiles', value: 'A2DP, AVRCP, HFP' },
          { label: 'Codecs', value: 'SBC, AAC, aptX, aptX Adaptive' },
          { label: 'Wired audio', value: '3.5 mm and 2.5 mm audio cable, 1.2 m, included' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Sennheiser’s product page does not state the weight, so this page does not either.',
          'No water- or sweat-resistance rating is stated on the product page.',
          'The page read for this entry does not state how many devices can be connected at once.',
        ],
      },
    ],
  },
  'sennheiser-hd-660s2': {
    slug: 'sennheiser-hd-660s2',
    displayName: 'Sennheiser HD 660S2',
    status: 'available',
    product: {
      name: 'Sennheiser HD 660S2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Sennheiser',
      buyUrl: 'https://link.amazon/B02YXw1eN',
      addedAt: '2026-12-08',
      description:
        'Sennheiser’s 300 Ω open-back headphone: 38 mm dynamic drivers, a vented magnet system with an aluminium voice coil, and two detachable 1.8 m cables — one 6.3 mm jack and one 4.4 mm balanced.',
      features: [
        '38 mm open-back dynamic drivers',
        '300 Ω impedance, aimed at dedicated headphone amplifiers',
        'Vented magnet system with an aluminium voice coil',
        'Detachable 1.8 m cables: 6.3 mm jack and 4.4 mm balanced',
        '260 g, with plush open-back ear cups',
        'Wired only: no Bluetooth, no microphone and no noise cancellation',
      ],
    },
    specSource:
      "Sennheiser's HD 660S2 product page on global.sennheiser-hearing.com, read in December 2026",
    metaDescription:
      'Sennheiser HD 660S2 specs: 38 mm open-back drivers, 300 ohms, 8 Hz to 41,500 Hz, 260 g, and two detachable 1.8 m cables including a 4.4 mm balanced lead.',
    images: [
      '/product-images/sennheiser-hd-660s2-01.webp',
      '/product-images/sennheiser-hd-660s2-02.webp',
      '/product-images/sennheiser-hd-660s2-03.webp',
      '/product-images/sennheiser-hd-660s2-04.webp',
    ],
    highlights: [
      { label: 'Driver', value: '38 mm' },
      { label: 'Impedance', value: '300 Ω' },
      { label: 'Bandwidth', value: '8 Hz to 41.5 kHz' },
      { label: 'Weight', value: '260 g' },
      { label: 'Cables', value: '6.3 mm and 4.4 mm, both 1.8 m' },
    ],
    keySpecs: [
      { label: 'Driver', value: '38 mm dynamic, open-back' },
      { label: 'Frequency response', value: '8 Hz to 41,500 Hz' },
      { label: 'Impedance', value: '300 Ω' },
      { label: 'Sound pressure level', value: '104 dB (1 kHz, 1 Vrms)' },
      { label: 'Weight', value: '260 g' },
      { label: 'Cable', value: 'Detachable, 1.8 m 6.3 mm jack and 1.8 m 4.4 mm balanced' },
      { label: 'Connection', value: 'Wired only' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Sennheiser' },
      { label: 'Model', value: 'HD 660S2' },
      { label: 'Magnet system', value: 'Vented, with an aluminium voice coil' },
      { label: 'In the box', value: 'Headphones, 1.8 m 6.3 mm cable, 1.8 m 4.4 mm balanced cable, 6.3 to 3.5 mm adapter and carry pouch' },
      { label: 'Microphone', value: 'None' },
      { label: 'Noise cancellation', value: 'None — passive open-back design' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: '38 mm dynamic driver' },
          { label: 'Acoustic design', value: 'Open-back, over-ear' },
          { label: 'Frequency response', value: '8 Hz to 41,500 Hz' },
          { label: 'Impedance', value: '300 Ω' },
          { label: 'Sound pressure level', value: '104 dB (1 kHz, 1 Vrms)' },
          { label: 'Voice coil', value: 'Aluminium' },
          { label: 'Magnet system', value: 'Vented' },
        ],
      },
      {
        group: 'Cables and connectors',
        rows: [
          { label: 'Detachable cable', value: 'Yes, both cables detach at the ear cup' },
          { label: 'Unbalanced cable', value: '1.8 m, 6.3 mm jack' },
          { label: 'Balanced cable', value: '1.8 m, 4.4 mm pentaconn' },
          { label: 'Adapter', value: '6.3 mm to 3.5 mm, included' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Weight', value: '260 g, without the cable' },
          { label: 'In the box', value: 'Headphones, both cables, adapter and carry pouch' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no microphone, no Bluetooth and no noise cancellation: this is a wired, passive headphone.',
          'Open-back ear cups let sound out as well as in, so the headphones are audible to anyone nearby and do not isolate from a room.',
          'A 300 Ω load is heavy for a phone or a laptop headphone jack; Sennheiser states the figure without recommending a source.',
          'Sennheiser’s product page states no colour options and no water-resistance rating.',
        ],
      },
    ],
  },
  'sennheiser-hd-560s': {
    slug: 'sennheiser-hd-560s',
    displayName: 'Sennheiser HD 560S',
    status: 'available',
    product: {
      name: 'Sennheiser HD 560S',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Sennheiser',
      buyUrl: 'https://link.amazon/B0g0tYnxg',
      addedAt: '2026-12-08',
      description:
        'An open-back wired headphone with angled transducers and a polymer-blend diaphragm, rated at 120 Ω with a detachable 1.8 m cable and a screw-on 6.3 mm adapter.',
      features: [
        'Open-back, over-ear design with angled E.A.R. transducers',
        'Polymer-blend diaphragm',
        '120 Ω impedance',
        'Detachable 1.8 m cable with a screw-on 6.3 mm adapter',
        '280 g, wired only',
      ],
    },
    specSource:
      "Sennheiser's HD 560S product page on global.sennheiser-hearing.com, read in December 2026",
    metaDescription:
      'Sennheiser HD 560S specs: open-back 120 ohm headphones, 6 Hz to 38,000 Hz, 280 g, angled transducers and a detachable 1.8 m cable with a 6.3 mm adapter.',
    images: [
      '/product-images/sennheiser-hd-560s-01.webp',
      '/product-images/sennheiser-hd-560s-02.webp',
      '/product-images/sennheiser-hd-560s-03.webp',
      '/product-images/sennheiser-hd-560s-04.webp',
    ],
    highlights: [
      { label: 'Design', value: 'Open-back' },
      { label: 'Impedance', value: '120 Ω' },
      { label: 'Bandwidth', value: '6 Hz to 38 kHz' },
      { label: 'Weight', value: '280 g' },
      { label: 'Cable', value: 'Detachable 1.8 m' },
    ],
    keySpecs: [
      { label: 'Acoustic design', value: 'Open-back, over-ear' },
      { label: 'Impedance', value: '120 Ω' },
      { label: 'Frequency response', value: '6 Hz to 38,000 Hz' },
      { label: 'Sound pressure level', value: '110 dB (1 kHz, 1 Vrms)' },
      { label: 'Weight', value: '280 g' },
      { label: 'Cable', value: 'Detachable 1.8 m, 3.5 mm plug' },
      { label: 'Connection', value: 'Wired only' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Sennheiser' },
      { label: 'Model', value: 'HD 560S' },
      { label: 'Diaphragm', value: 'Polymer-blend membrane' },
      { label: 'In the box', value: 'Headphones, 1.8 m cable, 3.5 to 6.3 mm adapter and a drawstring bag' },
      { label: 'Microphone', value: 'None' },
      { label: 'Noise cancellation', value: 'None — passive open-back design' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Acoustic design', value: 'Open-back, over-ear' },
          { label: 'Impedance', value: '120 Ω' },
          { label: 'Frequency response', value: '6 Hz to 38,000 Hz' },
          { label: 'Sound pressure level', value: '110 dB (1 kHz, 1 Vrms)' },
          { label: 'Diaphragm', value: 'Polymer-blend membrane' },
          { label: 'Transducers', value: 'Angled E.A.R. design' },
        ],
      },
      {
        group: 'Cable and connectors',
        rows: [
          { label: 'Detachable cable', value: 'Yes' },
          { label: 'Cable length', value: '1.8 m' },
          { label: 'Plug', value: '3.5 mm, with a screw-on 6.3 mm adapter' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Weight', value: '280 g' },
          { label: 'In the box', value: 'Headphones, cable, adapter and drawstring bag' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'No microphone, no Bluetooth and no noise cancellation — the headphone is passive and wired.',
          'Open-back cups leak sound into the room and let room noise in.',
          'Sennheiser’s product page does not state the driver diameter, so this page leaves it out.',
          'The product page states no colour options and no water-resistance rating.',
        ],
      },
    ],
  },
  'beyerdynamic-dt-990-pro': {
    slug: 'beyerdynamic-dt-990-pro',
    displayName: 'Beyerdynamic DT 990 PRO',
    status: 'available',
    product: {
      name: 'Beyerdynamic DT 990 PRO',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Beyerdynamic',
      buyUrl: 'https://link.amazon/B0bWHq5YQ',
      addedAt: '2026-12-08',
      description:
        'An open-back studio headphone with a 3 m cable, replaceable velour ear pads and a 250 Ω version for desktop gear, rated from 5 Hz to 35,000 Hz.',
      features: [
        'Open-back, over-ear studio design',
        '250 Ω version listed by Beyerdynamic alongside an 80 Ω version',
        '5 Hz to 35,000 Hz frequency response',
        'Replaceable velour ear pads',
        'Coiled 3 m cable on the 250 Ω model, with a 6.35 mm screw-on adapter',
      ],
    },
    specSource:
      "Beyerdynamic's DT 990 PRO product page and technical-data table on global.beyerdynamic.com, read in December 2026",
    metaDescription:
      'Beyerdynamic DT 990 PRO specs: open-back 250 ohm studio headphones, 5 Hz to 35,000 Hz, 250 g without cable, replaceable velour pads and a coiled 3 m lead.',
    images: [
      '/product-images/beyerdynamic-dt-990-pro-01.webp',
      '/product-images/beyerdynamic-dt-990-pro-02.webp',
      '/product-images/beyerdynamic-dt-990-pro-03.webp',
      '/product-images/beyerdynamic-dt-990-pro-04.webp',
      '/product-images/beyerdynamic-dt-990-pro-colour-black.webp',
      '/product-images/beyerdynamic-dt-990-pro-colour-gray.webp',
    ],
    highlights: [
      { label: 'Design', value: 'Open-back' },
      { label: 'Impedance', value: '250 Ω' },
      { label: 'Bandwidth', value: '5 Hz to 35 kHz' },
      { label: 'Weight', value: '250 g without cable' },
      { label: 'Cable', value: '3 m, coiled' },
    ],
    keySpecs: [
      { label: 'Acoustic design', value: 'Open-back, over-ear' },
      { label: 'Impedance', value: '250 Ω, with an 80 Ω version also listed' },
      { label: 'Frequency response', value: '5 Hz to 35,000 Hz' },
      { label: 'Nominal sound pressure level', value: '96 dB' },
      { label: 'Weight', value: '250 g without cable, 375 g with it' },
      { label: 'Cable', value: '3 m, coiled on the 250 Ω model' },
      { label: 'Connection', value: 'Wired only' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Beyerdynamic' },
      { label: 'Model', value: 'DT 990 PRO' },
      { label: 'Ear pads', value: 'Velour, replaceable' },
      { label: 'Plug', value: '3.5 mm mini-jack with a screw-on 6.35 mm adapter' },
      { label: 'Headband', value: 'Spring steel' },
      { label: 'Microphone', value: 'None' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Acoustic design', value: 'Open-back, over-ear' },
          { label: 'Impedance', value: '250 Ω, or 80 Ω in the other version' },
          { label: 'Frequency response', value: '5 Hz to 35,000 Hz' },
          { label: 'Nominal sound pressure level', value: '96 dB' },
          { label: 'Ear pads', value: 'Velour, replaceable' },
        ],
      },
      {
        group: 'Cable and connectors',
        rows: [
          { label: 'Cable', value: '3 m coiled on the 250 Ω model, 3 m straight on the 80 Ω model' },
          { label: 'Detachable', value: 'No — the cable is fixed and enters one ear cup' },
          { label: 'Plug', value: '3.5 mm mini-jack, with a screw-on 6.35 mm adapter' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Weight', value: '250 g without cable; 375 g with the cable' },
          { label: 'Headband', value: 'Spring steel' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The cable is not detachable, so a damaged lead means a repair rather than a swap.',
          'There is no microphone, no Bluetooth and no noise cancellation.',
          'The open-back cups leak sound outwards, which makes this a poor choice next to an open microphone.',
          'Beyerdynamic’s technical-data table does not list the box contents, so this page does not either.',
        ],
      },
    ],
  },
  'beyerdynamic-dt-770-pro-x': {
    slug: 'beyerdynamic-dt-770-pro-x',
    displayName: 'Beyerdynamic DT 770 PRO X',
    status: 'available',
    product: {
      name: 'Beyerdynamic DT 770 PRO X',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Beyerdynamic',
      buyUrl: 'https://link.amazon/B07SSpWZ7',
      addedAt: '2026-12-08',
      description:
        'A closed-back studio headphone built on the 48 Ω STELLAR.45 driver, with a detachable 3 m cable that locks into a mini-XLR socket and replaceable parts.',
      features: [
        'Closed-back, over-ear studio design',
        '48 Ω STELLAR.45 dynamic driver',
        'Detachable 3 m cable with a lockable 3-pin mini-XLR connector',
        '5 Hz to 40,000 Hz frequency response',
        'Screw-on 6.35 mm adapter included',
      ],
    },
    specSource:
      "Beyerdynamic's DT 770 PRO X product page and technical-data table on beyerdynamic.com (the 100-year limited-edition page now redirects to the standard model), read in December 2026",
    metaDescription:
      'Beyerdynamic DT 770 PRO X specs: closed-back 48 ohm studio headphones with a STELLAR.45 driver, detachable 3 m mini-XLR cable and a 5 Hz to 40 kHz rating.',
    images: [
      '/product-images/beyerdynamic-dt-770-pro-x-01.webp',
      '/product-images/beyerdynamic-dt-770-pro-x-02.webp',
      '/product-images/beyerdynamic-dt-770-pro-x-03.webp',
      '/product-images/beyerdynamic-dt-770-pro-x-04.webp',
    ],
    highlights: [
      { label: 'Design', value: 'Closed-back' },
      { label: 'Driver', value: 'STELLAR.45' },
      { label: 'Impedance', value: '48 Ω' },
      { label: 'Weight', value: '305 g without cable' },
      { label: 'Cable', value: '3 m, detachable' },
    ],
    keySpecs: [
      { label: 'Acoustic design', value: 'Closed-back, over-ear' },
      { label: 'Driver', value: 'STELLAR.45 dynamic driver' },
      { label: 'Impedance', value: '48 Ω' },
      { label: 'Frequency response', value: '5 Hz to 40,000 Hz' },
      { label: 'Sound pressure level', value: '98 dB at 1 mW / 500 Hz; 112 dB at 1 V / 500 Hz' },
      { label: 'Weight', value: '305 g without cable' },
      { label: 'Cable', value: '3 m straight, single-sided, detachable' },
      { label: 'Connection', value: 'Wired only' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Beyerdynamic' },
      { label: 'Model', value: 'DT 770 PRO X' },
      { label: 'Connector', value: 'Lockable 3-pin mini-XLR at the ear cup' },
      { label: 'Plug', value: 'Gold-plated 3.5 mm, with a screw-on 6.35 mm adapter' },
      { label: 'Headband', value: 'With a fontanelle recess' },
      { label: 'Microphone', value: 'None' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Acoustic design', value: 'Closed-back, over-ear' },
          { label: 'Driver', value: 'STELLAR.45 dynamic driver' },
          { label: 'Impedance', value: '48 Ω' },
          { label: 'Frequency response', value: '5 Hz to 40,000 Hz' },
          { label: 'Sound pressure level', value: '98 dB at 1 mW / 500 Hz; 112 dB at 1 V / 500 Hz' },
        ],
      },
      {
        group: 'Cable and connectors',
        rows: [
          { label: 'Cable', value: '3 m straight, single-sided' },
          { label: 'Detachable', value: 'Yes, with a lockable 3-pin mini-XLR' },
          { label: 'Plug', value: 'Gold-plated 3.5 mm, with a screw-on 6.35 mm adapter' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Weight', value: '305 g without cable' },
          { label: 'Headband', value: 'With a fontanelle recess' },
          { label: 'Finish', value: 'Black' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Closed-back is not noise cancellation: there is no ANC, no Bluetooth and no microphone.',
          'This was Beyerdynamic’s 100-year limited edition; the manufacturer now sells the same model as the standard DT 770 PRO X, so the box wording varies by stock.',
          'The product page states no water-resistance rating and no alternative colours.',
        ],
      },
    ],
  },
  'sony-wh-1000xm5-headphones': {
    slug: 'sony-wh-1000xm5-headphones',
    // Prices entered by hand by the owner on 2026-10-21; not fetched from any API.
    priceBox: {
      label: 'Owner-entered price',
      amount: '$199.99',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Sony WH-1000XM5',
    status: 'available',
    // Values below come from Sony's own WH-1000XM5 specification sheet and help
    // guide (driver type/size, weight, battery and charge times, codecs,
    // ports, in-box contents, "the headset is not waterproof"). Feature names
    // that are not in the numbered spec list — Auto NC Optimizer, multipoint,
    // hands-free calling — come from the product's own Amazon listing data in
    // src/data/products.ts, which the catalog stores as real listing facts.
    specSource:
      "Sony's WH-1000XM5 help guide and specification sheet, plus Sony's WH-1000XM4 help guide, Bose's QuietComfort Ultra Headphones (2nd Gen) pages and Apple's AirPods Max 2 technical specifications — all checked against the manufacturers' own pages in October 2026, together with the product's Amazon listing data",
    metaDescription:
      'Sony WH-1000XM5 spec sheet: 30 mm drivers, up to 30 hours with noise canceling, LDAC and multipoint, and wired listening explained.',
    images: [
      '/product-images/sony-wh-1000xm5-headphones-front.webp',
      '/product-images/sony-wh-1000xm5-headphones-case.webp',
      '/product-images/sony-wh-1000xm5-headphones-laptop.webp',
      '/product-images/sony-wh-1000xm5-headphones-midnight-blue.webp',
    ],
    highlights: [
      { label: 'Driver', value: '30 mm' },
      { label: 'Playback', value: 'Up to 30 h' },
      { label: 'Weight', value: 'Approx. 250 g' },
      { label: 'Codecs', value: 'SBC, AAC, LDAC' },
      { label: 'Bluetooth', value: 'Version 5.2' },
    ],
    // Sony's help guide ships two box variants: the WH-1000XM5 with a carrying
    // case and the WH-1000XM5SA with a pouch. The chips are informational —
    // this store shows no price, so nothing here changes a figure.
    variants: [
      {
        label: 'Model',
        options: [
          { label: 'WH-1000XM5', note: 'Carrying case in the box' },
          { label: 'WH-1000XM5SA', note: 'Carrying pouch in the box' },
        ],
      },
    ],
    keySpecs: [
      { label: 'Driver unit', value: '30 mm, closed dynamic over-ear' },
      { label: 'Playback, canceling on', value: 'Up to 30 hours (AAC)' },
      { label: 'Playback, canceling off', value: 'Up to 40 hours (AAC)' },
      { label: 'Codecs', value: 'SBC, AAC, LDAC' },
      { label: 'Bluetooth', value: 'Version 5.2' },
      { label: 'Multipoint', value: 'Two devices connected at once' },
      { label: 'Wired listening', value: 'Headphone cable included' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Sony' },
      { label: 'Model', value: 'WH-1000XM5' },
      { label: 'Weight', value: 'Approx. 250 g (8.82 oz)' },
      { label: 'Charge time', value: 'Approx. 3.5 hours over USB Type-C' },
      { label: 'Quick charge', value: '3 min for about 1 hour of playback' },
      { label: 'In the box', value: 'Carrying case, headphone cable and USB Type-C cable' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Type', value: 'Closed, dynamic over-ear' },
          { label: 'Driver unit', value: '30 mm' },
          { label: 'Volume control', value: 'Touch sensor control panel' },
          { label: 'Supported codecs', value: 'SBC, AAC, LDAC' },
        ],
      },
      {
        group: 'Noise canceling & calls',
        rows: [
          { label: 'Noise canceling', value: 'Dual-processor system with multiple microphones' },
          { label: 'Auto NC Optimizer', value: 'Yes — adapts to your environment and how you wear it' },
          { label: 'Ambient sound mode', value: 'Yes' },
          { label: 'Hands-free calling', value: 'Yes — built-in microphones, no boom arm' },
        ],
      },
      {
        group: 'Battery & charging',
        rows: [
          { label: 'Music playback (noise canceling on)', value: 'Up to 30 hours' },
          { label: 'Music playback (noise canceling off)', value: 'Up to 40 hours' },
          { label: 'Charging', value: 'USB-C' },
          { label: 'Charge time', value: 'Approx. 3.5 hours' },
          { label: 'Quick charge', value: '10 minutes for up to 5 hours of playback' },
        ],
      },
      {
        group: 'Connectivity',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.2' },
          { label: 'Multipoint', value: 'Yes — two devices connected at once' },
          { label: 'Wired listening', value: '3.5 mm jack (cable included)' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Weight', value: 'Approx. 250 g (8.82 oz)' },
          { label: 'Water resistance', value: 'None — the headset is not waterproof' },
          { label: 'In the box', value: 'Carrying case, headphone cable and USB charging cable' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Not waterproof — Sony warns that charging it while wet with rain or sweat can cause a malfunction.',
          'It cannot play, pair or power on while charging; starting a charge switches it off.',
          'No folding step is documented, so it travels in its case rather than a pocket.',
          'Noise canceling works on low-frequency noise and is documented as less effective for voices.',
        ],
      },
    ],
  },

  // ── Standalone entries ────────────────────────────────────────────────────
  // None of these products is in src/data/products.ts: they get no shop card
  // and no /product page, only the spec sheet below. Every fact in a `product`
  // block comes from the manufacturer's own pages (see `specSource` on each
  // entry). No price and no rating is stored on any of them, so their pages
  // render the Amazon button alone — nothing is ever estimated or hardcoded.
  'apple-airpods-pro-3': {
    slug: 'apple-airpods-pro-3',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$126',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Apple AirPods Pro 3',
    status: 'available',
    product: {
      name: 'Apple AirPods Pro 3',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      buyUrl: 'https://amzn.to/4hMbPrN',
      brand: 'Apple',
      description:
        "Apple's third-generation in-ear earbuds: the H2 chip, active noise cancellation, hearing health tools, heart-rate sensing for workouts and an IP57 rating on both the earbuds and the charging case.",
      features: [
        'Apple H2 headphone chip with Adaptive Audio',
        "Apple claims up to twice the noise reduction of AirPods Pro 2",
        'Hearing Test, Hearing Aid and Hearing Protection built in',
        'Heart-rate sensor for workouts',
        'IP57 dust, sweat and water resistance on the earbuds and the case',
      ],
    },
    // Apple's AirPods Pro 3 technical specifications page, the AirPods Pro 3
    // newsroom announcement (noise-cancellation multiples, heart-rate sensing)
    // and Apple's support guidance on dust, sweat and water resistance.
    specSource:
      "Apple's AirPods Pro 3 technical specifications page and hearing-health page, Apple's AirPods Pro 3 newsroom announcement, and Apple's published guidance on dust, sweat and water resistance — all checked against Apple's own pages in October 2026",
    metaTitle: 'Apple AirPods Pro 3 Specs: Weight, Battery & Buying Guide',
    metaDescription:
      "AirPods Pro 3 spec sheet: each earbud weighs 5.55 g, plus the H2 chip, Apple's noise-cancellation claims, hearing health tools and an IP57 rating.",
    images: [
      '/product-images/apple-airpods-pro-3-earbuds-charging-case.webp',
      '/product-images/apple-airpods-pro-3-retail-box.webp',
      '/product-images/apple-airpods-pro-3-paired-with-iphone.webp',
    ],
    highlights: [
      { label: 'Chip', value: 'Apple H2' },
      { label: 'Noise cancellation', value: 'Up to 2x AirPods Pro 2' },
      { label: 'Listening', value: 'Up to 8 h' },
      { label: 'With case', value: 'Up to 24 h' },
      { label: 'Resistance', value: 'IP57' },
    ],
    keySpecs: [
      { label: 'Chip', value: 'Apple H2 headphone chip' },
      { label: 'Noise cancellation', value: 'Apple claims up to 2x more than AirPods Pro 2' },
      { label: 'Listening time', value: 'Up to 8 hours with noise cancellation on' },
      { label: 'With the charging case', value: 'Up to 24 hours of listening' },
      { label: 'Dust, sweat and water', value: 'IP57 on the earbuds and the charging case' },
      { label: 'Bluetooth', value: 'Version 5.3' },
      {
        label: 'Charging case',
        value: 'USB-C MagSafe case with a speaker and a lanyard loop',
      },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Apple' },
      { label: 'Model', value: 'AirPods Pro 3' },
      { label: 'Weight, each earbud', value: '5.55 g (0.20 oz)' },
      { label: 'Weight, charging case', value: '43.99 g (1.55 oz)' },
      { label: 'Ear tips', value: 'Five sizes: XXS, XS, S, M and L' },
      {
        label: 'In the box',
        value:
          'AirPods Pro 3, the USB-C MagSafe charging case and five ear-tip sizes — Apple lists the USB-C cable as sold separately',
      },
      { label: 'Heart-rate sensor', value: 'Built in, for workouts' },
    ],
    specs: [
      {
        group: 'Audio and chip',
        rows: [
          { label: 'Chip', value: 'Apple H2 headphone chip' },
          { label: 'Driver', value: 'Custom high-excursion Apple driver' },
          { label: 'Amplifier', value: 'Custom high dynamic range amplifier' },
          { label: 'Acoustic architecture', value: 'Multiport' },
          { label: 'Adaptive EQ', value: 'Yes' },
          { label: 'Personalized Volume', value: 'Yes' },
          {
            label: 'Spatial audio',
            value: 'Personalized Spatial Audio with dynamic head tracking',
          },
        ],
      },
      {
        group: 'Noise control',
        rows: [
          {
            label: 'Active Noise Cancellation',
            value: 'Apple claims up to 2x more noise reduction than AirPods Pro 2',
          },
          { label: 'Transparency mode', value: 'Yes' },
          { label: 'Adaptive Audio', value: 'Yes' },
          { label: 'Conversation Awareness', value: 'Yes' },
          { label: 'Loud Sound Reduction', value: 'Yes' },
          { label: 'Voice Isolation', value: 'Yes' },
        ],
      },
      {
        group: 'Hearing health',
        rows: [
          { label: 'Hearing Test', value: 'Yes' },
          { label: 'Hearing Aid', value: 'Yes' },
          { label: 'Hearing Protection', value: 'Yes' },
          {
            label: 'Availability',
            value: 'Apple notes that feature availability can vary by region',
          },
        ],
      },
      {
        group: 'Sensors and fitness',
        rows: [
          { label: 'Heart-rate sensor', value: 'Built in' },
          {
            label: 'Workout support',
            value: 'Apple lists heart rate and calories across up to 50 workout types in the Fitness app',
          },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Listening, noise cancellation on', value: 'Up to 8 hours' },
          {
            label: 'Listening, spatial audio with head tracking',
            value: 'Up to 7.5 hours',
          },
          {
            label: 'Workouts with heart-rate sensing',
            value: 'Up to 6.5 hours',
          },
          {
            label: 'Transparency mode with Hearing Aid',
            value: 'Up to 10 hours',
          },
          { label: 'Total with the charging case', value: 'Up to 24 hours' },
          { label: 'Quick charge', value: 'Five minutes in the case for around an hour of listening' },
          {
            label: 'Charging',
            value: 'USB-C, MagSafe, an Apple Watch charger or a Qi-certified charger',
          },
        ],
      },
      {
        group: 'Connectivity',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          {
            label: 'Live Translation',
            value:
              'Requires an Apple Intelligence-enabled iPhone running iOS 26 or later, per Apple',
          },
          {
            label: 'Paired devices',
            value: 'iPhone, iPad, Apple Watch, Mac, Apple TV and Apple Vision Pro',
          },
        ],
      },
      {
        group: 'Fit and build',
        rows: [
          { label: 'Ear tips', value: 'Five sizes: XXS, XS, S, M and L' },
          { label: 'Dust, sweat and water resistance', value: 'IP57 on the earbuds and the case' },
          {
            label: 'What IP57 means to Apple',
            value: 'Up to 1 metre of water for up to 30 minutes, and not for swimming or showering',
          },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Apple states the earbuds are not waterproof or sweatproof, that resistance is not permanent, and that they should not be charged while wet.',
          'The USB-C charge cable is listed as sold separately.',
          'Live Translation needs a compatible Apple Intelligence iPhone, and the hearing features vary by region — both per Apple.',
          "Battery hours are Apple's own ratings under set conditions rather than independent measurements.",
        ],
      },
    ],
  },

  'dji-osmo-action-5-pro': {
    slug: 'dji-osmo-action-5-pro',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$229.00',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'DJI Osmo Action 5 Pro',
    status: 'available',
    product: {
      name: 'DJI Osmo Action 5 Pro',
      category: 'Cameras',
      categorySlug: 'cameras',
      buyUrl: 'https://amzn.to/4ymihL0',
      brand: 'DJI',
      description:
        'A mount-anywhere action camera with a 1/1.3-inch sensor, 4K recording at up to 120 fps, RockSteady stabilisation, 47 GB of built-in storage and a 20 m depth rating without a housing.',
      features: [
        '1/1.3-inch CMOS sensor with up to 40 MP stills',
        '4K video at up to 120 fps',
        'RockSteady 3.0, RockSteady 3.0+, HorizonBalancing and HorizonSteady',
        '64 GB of built-in storage with 47 GB available, plus microSD up to 1 TB',
        'Waterproof to 20 m without a case, 60 m with the waterproof case',
      ],
    },
    // DJI's official Osmo Action 5 Pro specifications table and DJI's own FAQ
    // and support pages for the model (stabilisation limits, cold-weather
    // runtime, the 30 W charger note and the missing charging time).
    specSource:
      "DJI's Osmo Action 5 Pro specifications table and DJI's official Osmo Action 5 Pro product and FAQ pages — all checked against DJI's own pages in October 2026",
    metaDescription:
      'DJI Osmo Action 5 Pro spec sheet: a 1/1.3-inch sensor, 4K at up to 120 fps, RockSteady stabilisation, 47 GB of built-in storage and a 20 m depth rating.',
    images: [
      '/product-images/dji-osmo-action-5-pro-two-cameras.webp',
      '/product-images/dji-osmo-action-5-pro-battery-case.webp',
      '/product-images/dji-osmo-action-5-pro-handlebar-mount.webp',
      '/product-images/dji-osmo-action-5-pro-selfie-stick-kit.webp',
    ],
    highlights: [
      { label: 'Sensor', value: '1/1.3-inch CMOS' },
      { label: 'Video', value: '4K up to 120 fps' },
      { label: 'Stabilisation', value: 'RockSteady 3.0' },
      { label: 'Storage', value: '47 GB built in' },
      { label: 'Water', value: 'To 20 m' },
    ],
    keySpecs: [
      { label: 'Sensor', value: '1/1.3-inch CMOS' },
      { label: 'Photos', value: 'Up to 40 MP (7296 x 5472)' },
      { label: 'Video', value: '4K at up to 120 fps' },
      {
        label: 'Stabilisation',
        value: 'RockSteady 3.0, RockSteady 3.0+, HorizonBalancing and HorizonSteady',
      },
      { label: 'Screens', value: 'Two OLED touchscreens: 1.46-inch front, 2.5-inch rear' },
      { label: 'Battery', value: '1950 mAh, up to 240 minutes of recording per DJI' },
      { label: 'Water resistance', value: 'To 20 m without a case, 60 m with the waterproof case' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'DJI' },
      { label: 'Model', value: 'Osmo Action 5 Pro' },
      { label: 'Weight', value: '146 g' },
      { label: 'Dimensions', value: '70.5 x 44.2 x 32.8 mm' },
      { label: 'Built-in storage', value: '64 GB total, 47 GB available to use' },
      { label: 'Expandable storage', value: 'microSD cards up to 1 TB' },
      { label: 'Operating temperature', value: '-20 C to 45 C' },
      {
        label: 'Mounting',
        value: "DJI's quick-release locking clips, with an adapter mount for third-party accessories",
      },
    ],
    specs: [
      {
        group: 'Camera',
        rows: [
          { label: 'Sensor', value: '1/1.3-inch CMOS' },
          { label: 'Maximum photo size', value: '7296 x 5472 pixels, around 40 MP' },
          { label: 'Field of view', value: '155 degrees' },
          { label: 'Aperture', value: 'f/2.8' },
          { label: 'Focus range', value: '0.35 m to infinity' },
          { label: 'ISO range, photo', value: '100 to 25,600' },
          { label: 'ISO range, video', value: '100 to 51,200' },
          { label: 'Photo formats', value: 'JPEG and RAW' },
        ],
      },
      {
        group: 'Video',
        rows: [
          { label: '4K (16:9)', value: '24 to 60 fps, plus 100 and 120 fps' },
          { label: '4K (4:3)', value: '24 to 60 fps, plus 100 and 120 fps' },
          { label: '2.7K (16:9)', value: '24 to 60 fps, plus 100 and 120 fps' },
          { label: '1080p (16:9)', value: '24 to 60 fps, plus 100, 120, 200 and 240 fps' },
          {
            label: 'Slow motion',
            value: '4K at 120 fps (4x), 2.7K at 120 fps (4x) and 1080p at 240 fps (8x)',
          },
          { label: 'Colour', value: '10-bit, D-Log M and HLG' },
          { label: 'Maximum bitrate', value: '120 Mbps' },
          { label: 'Format', value: 'MP4 (HEVC)' },
        ],
      },
      {
        group: 'Stabilisation',
        rows: [
          { label: 'RockSteady 3.0', value: 'Yes' },
          { label: 'RockSteady 3.0+', value: 'Yes' },
          {
            label: 'HorizonBalancing',
            value: '1080p, 2.7K or 4K (16:9) at 60 fps or below',
          },
          { label: 'HorizonSteady', value: '1080p or 2.7K (16:9) at 60 fps or below' },
          {
            label: 'Where it does not apply',
            value: "DJI states electronic stabilisation is not supported in Timelapse or Slow Motion",
          },
        ],
      },
      {
        group: 'Storage and audio',
        rows: [
          { label: 'Built-in storage', value: '64 GB total with 47 GB available for use' },
          { label: 'microSD', value: 'Cards up to 1 TB' },
          { label: 'Microphones', value: 'Three built in' },
          { label: 'Audio recording', value: '48 kHz, 16-bit AAC' },
        ],
      },
      {
        group: 'Screens',
        rows: [
          {
            label: 'Front',
            value: '1.46-inch OLED touchscreen, 342 x 342, 800 cd/m2 typical brightness',
          },
          {
            label: 'Rear',
            value:
              '2.5-inch OLED touchscreen, 400 x 712, 800 cd/m2 typical and 1000 cd/m2 peak brightness',
          },
        ],
      },
      {
        group: 'Battery and power',
        rows: [
          { label: 'Battery', value: '1950 mAh, 7.5 Wh, 3.87 V' },
          {
            label: 'Recording time',
            value:
              "Up to 240 minutes per DJI, measured at 25 C recording 1080p/24 with RockSteady on and the screens and Wi-Fi off",
          },
          {
            label: 'Cold weather',
            value: 'Up to 3.6 hours at -20 C in DJI laboratory conditions',
          },
          { label: 'Operating temperature', value: '-20 C to 45 C' },
          { label: 'Charging temperature', value: '5 C to 40 C' },
          {
            label: 'Charger',
            value: 'DJI states a 30 W USB-C charger is supported, sold separately',
          },
        ],
      },
      {
        group: 'Ruggedness and body',
        rows: [
          { label: 'Water resistance', value: 'To 20 m without a case, 60 m with the waterproof case' },
          { label: 'IP rating', value: 'IP68 for the camera and the case, per DJI' },
          { label: 'Dimensions', value: '70.5 x 44.2 x 32.8 mm' },
          { label: 'Weight', value: '146 g' },
          {
            label: 'Mounting',
            value: 'Quick-release locking clips and a magnetic ball-joint adapter mount',
          },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'DJI does not state a charging time on its specifications or FAQ pages, so none is listed here.',
          'Electronic stabilisation is not supported in Timelapse or Slow Motion, per DJI.',
          'HorizonSteady and HorizonBalancing stop at 60 fps, and HorizonSteady at 1080p or 2.7K (16:9).',
          'DJI warns against hot springs, extreme underwater environments and corrosive liquids.',
          'The runtime and cold-weather figures are DJI laboratory measurements rather than independent results.',
        ],
      },
    ],
  },

  'samsung-galaxy-tab-s10-ultra': {
    slug: 'samsung-galaxy-tab-s10-ultra',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$1,099.99',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Samsung Galaxy Tab S10 Ultra',
    status: 'available',
    product: {
      name: 'Samsung Galaxy Tab S10 Ultra',
      category: 'Laptops & PCs',
      categorySlug: 'laptops',
      buyUrl: 'https://amzn.to/3VPbN9Z',
      brand: 'Samsung',
      description:
        "Samsung's 14.6-inch tablet with a 120 Hz Dynamic AMOLED 2X display, up to 16 GB of memory, an S Pen in the box, an 11,200 mAh battery and IP68 water and dust resistance.",
      features: [
        '14.6-inch Dynamic AMOLED 2X display at 120 Hz',
        'Up to 16 GB of RAM and 1 TB of storage',
        'S Pen included in the box',
        '11,200 mAh battery with 45 W Super Fast Charging support',
        'IP68 water and dust resistance',
      ],
    },
    // Samsung's US Galaxy Tab S10 pages and the US support article for the
    // model, with dimensions, weight and materials from Samsung's own official
    // product specification page for the Wi-Fi model. Samsung's US pages for
    // this tablet do not state the processor, so the sheet carries no chip row.
    specSource:
      "Samsung's US Galaxy Tab S10 series pages and US support article for the Galaxy Tab S10 Ultra, together with Samsung's own official product specification page for the Wi-Fi model (dimensions, weight and materials) — all checked against Samsung's pages in October 2026",
    metaDescription:
      'Galaxy Tab S10 Ultra spec sheet: a 14.6-inch 120 Hz AMOLED display, up to 16 GB of memory, the S Pen in the box, IP68 protection and an 11,200 mAh battery.',
    images: [
      '/product-images/samsung-galaxy-tab-s10-ultra-angled-view.webp',
      '/product-images/samsung-galaxy-tab-s10-ultra-desk-setup.webp',
    ],
    highlights: [
      { label: 'Display', value: '14.6-inch AMOLED' },
      { label: 'Refresh rate', value: '120 Hz' },
      { label: 'Memory', value: 'Up to 16 GB' },
      { label: 'Battery', value: '11,200 mAh' },
      { label: 'Resistance', value: 'IP68' },
    ],
    keySpecs: [
      { label: 'Display', value: '14.6-inch Dynamic AMOLED 2X, 2960 x 1848' },
      { label: 'Refresh rate', value: 'Up to 120 Hz' },
      { label: 'Memory and storage', value: 'Up to 16 GB of RAM; 256 GB, 512 GB or 1 TB' },
      { label: 'Expandable storage', value: 'microSD cards up to 1.5 TB' },
      { label: 'Battery', value: '11,200 mAh, up to 16 hours of video playback per Samsung' },
      { label: 'Charging', value: '45 W Super Fast Charging support, charger sold separately' },
      { label: 'S Pen', value: 'Included in the box' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Samsung' },
      { label: 'Model', value: 'Galaxy Tab S10 Ultra' },
      { label: 'Frame', value: 'Enhanced Armor Aluminum' },
      { label: 'Thickness', value: '5.4 mm' },
      { label: 'Weight', value: '718 g for the Wi-Fi model' },
      { label: 'Rear cameras', value: '13 MP wide and 8 MP ultra wide' },
      { label: 'Front cameras', value: '12 MP wide and 12 MP ultra wide' },
      { label: 'Speakers', value: 'Quad speakers with Dolby Atmos' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '14.6 inches across the full rectangle, 14.5 inches with rounded corners' },
          { label: 'Panel', value: 'Dynamic AMOLED 2X' },
          { label: 'Resolution', value: '2960 x 1848 (WQXGA+)' },
          { label: 'Refresh rate', value: 'Up to 120 Hz' },
          { label: 'Coating', value: 'Anti-reflection treatment' },
        ],
      },
      {
        group: 'Memory and storage',
        rows: [
          { label: 'Memory', value: 'Up to 16 GB of RAM' },
          { label: 'Storage', value: '256 GB, 512 GB or 1 TB' },
          { label: 'microSD', value: 'Cards up to 1.5 TB, sold separately' },
          {
            label: 'Not published by Samsung US',
            value: 'The processor is not named on the US pages for this model, so no chip row is listed',
          },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Capacity', value: '11,200 mAh typical' },
          {
            label: 'Video playback',
            value: "Up to 16 hours, Samsung's own 720p local-playback measurement",
          },
          { label: 'Charging', value: '45 W Super Fast Charging support' },
          { label: 'Charger', value: 'Sold separately, per Samsung' },
        ],
      },
      {
        group: 'Cameras and audio',
        rows: [
          { label: 'Rear camera', value: '13 MP wide and 8 MP ultra wide' },
          { label: 'Front camera', value: '12 MP wide and 12 MP ultra wide' },
          { label: 'Speakers', value: 'Quad speakers with Dolby Atmos' },
        ],
      },
      {
        group: 'Build and durability',
        rows: [
          { label: 'Frame', value: 'Enhanced Armor Aluminum' },
          { label: 'Water and dust resistance', value: 'IP68' },
          {
            label: 'What Samsung says IP68 covers',
            value: 'Up to 5 feet of water for up to 30 minutes, with the device rinsed and dried afterwards',
          },
          { label: 'S Pen resistance', value: 'IP68 rated, per Samsung' },
          { label: 'Thickness', value: '5.4 mm' },
          { label: 'Weight', value: '718 g for the Wi-Fi model' },
        ],
      },
      {
        group: 'S Pen and Galaxy AI',
        rows: [
          { label: 'S Pen', value: 'Included with the tablet' },
          { label: 'Circle to Search', value: 'Yes' },
          { label: 'Note Assist', value: 'Yes, including transcription, organising and summarising notes' },
          { label: 'Sketch to Image', value: 'Yes' },
          { label: 'Transcript assist', value: 'Yes, in Samsung Notes' },
          { label: 'Gallery tools', value: 'Portrait Studio, Live Effects and Instant Slow-mo' },
          { label: 'Translation', value: 'Website and PDF text translation' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Samsung does not publish the processor name on the US pages for this model, so the chip is left out rather than guessed.',
          'The US pages reviewed state no operating-system version and no operating-system upgrade promise for the Tab S10 Ultra.',
          'The 45 W charger is sold separately.',
          'Video playback time is Samsung\u2019s own laboratory figure for local 720p playback rather than an independent measurement.',
          'Samsung advises that water resistance is not permanent and can be reduced by damage or wear.',
        ],
      },
    ],
  },

  'samsung-galaxy-s26-ultra': {
    slug: 'samsung-galaxy-s26-ultra',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$1,598.99',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Samsung Galaxy S26 Ultra',
    status: 'available',
    product: {
      name: 'Samsung Galaxy S26 Ultra',
      category: 'Smartphones',
      categorySlug: 'smartphones',
      buyUrl: 'https://amzn.to/4BmbqnM',
      brand: 'Samsung',
      description:
        "Samsung's flagship phone with a 6.9-inch QHD+ display and a built-in Privacy Display, a 200 MP main camera, the Snapdragon 8 Elite Gen 5 for Galaxy and a 5,000 mAh battery with up to 60 W charging.",
      features: [
        '6.9-inch QHD+ Dynamic AMOLED 2X display with a Privacy Display',
        '200 MP main camera with a 50 MP ultra wide and a quad telephoto system',
        'Snapdragon 8 Elite Gen 5 for Galaxy',
        '5,000 mAh battery with up to 60 W wired charging',
        'S Pen included, with IP68 water and dust resistance',
      ],
    },
    // Samsung's US Galaxy S26 Ultra comparison pages and support articles for
    // memory and storage, cameras, battery and charging, the IP rating and the
    // S Pen, plus the US purchase page for the model. Samsung's US pages do not
    // publish the weight, so no weight row is listed.
    specSource:
      "Samsung's US Galaxy S26 Ultra comparison and purchase pages and Samsung's US support articles for memory and storage, camera, battery and charging, IP rating and S Pen — all checked against Samsung's own pages in October 2026",
    metaDescription:
      'Galaxy S26 Ultra spec sheet: a 6.9-inch QHD+ display with a Privacy Display, a 200 MP main camera, the Snapdragon 8 Elite Gen 5 and a 5,000 mAh battery.',
    images: [
      '/product-images/samsung-galaxy-s26-ultra-with-s-pen.webp',
      '/product-images/samsung-galaxy-s26-ultra-galaxy-ai.webp',
      '/product-images/samsung-galaxy-s26-ultra-camera-detail.webp',
      '/product-images/samsung-galaxy-s26-ultra-side-profile.webp',
    ],
    highlights: [
      { label: 'Display', value: '6.9-inch QHD+' },
      { label: 'Main camera', value: '200 MP' },
      { label: 'Processor', value: 'Snapdragon 8 Elite Gen 5' },
      { label: 'Battery', value: '5,000 mAh' },
      { label: 'Charging', value: 'Up to 60 W' },
    ],
    keySpecs: [
      { label: 'Display', value: '6.9-inch Dynamic AMOLED 2X at QHD+' },
      { label: 'Refresh rate', value: 'Up to 120 Hz, adaptive' },
      { label: 'Processor', value: 'Snapdragon 8 Elite Gen 5 for Galaxy' },
      {
        label: 'Rear cameras',
        value: '200 MP wide, 50 MP ultra wide and a 50 MP + 10 MP quad telephoto system',
      },
      { label: 'Front camera', value: '12 MP' },
      { label: 'Battery', value: '5,000 mAh' },
      { label: 'Charging', value: 'Up to 60 W wired and up to 25 W wireless, with Wireless PowerShare' },
      { label: 'Durability', value: 'IP68, with an Armor Aluminum frame and Gorilla Armor 2' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Samsung' },
      { label: 'Model', value: 'Galaxy S26 Ultra' },
      { label: 'Memory and storage', value: '12 GB with 256 GB or 512 GB; 16 GB with 1 TB' },
      { label: 'S Pen', value: 'Included; Samsung states it does not support Bluetooth or Air Actions' },
      {
        label: 'Privacy Display',
        value: 'Samsung states the screen appears dark when viewed from an angle',
      },
      { label: 'Thickness', value: '7.9 mm as published on Samsung\u2019s US pages' },
      { label: 'Wireless charging', value: 'Super Fast Wireless Charging up to 25 W' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '6.9 inches across the full rectangle, 6.7 inches with rounded corners' },
          { label: 'Panel', value: 'Dynamic AMOLED 2X' },
          { label: 'Resolution', value: 'QHD+ as Samsung lists it' },
          { label: 'Refresh rate', value: 'Up to 120 Hz, adaptive' },
          {
            label: 'Privacy Display',
            value: 'Built in; Samsung says the display appears dark from an angle',
          },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          { label: 'Processor', value: 'Snapdragon 8 Elite Gen 5 for Galaxy' },
          {
            label: 'US configurations',
            value: '12 GB of RAM with 256 GB or 512 GB of storage, and 16 GB with 1 TB',
          },
        ],
      },
      {
        group: 'Cameras',
        rows: [
          { label: 'Main', value: '200 MP wide, f/1.4' },
          { label: 'Ultra wide', value: '50 MP, f/1.9' },
          { label: 'Telephoto', value: '50 MP f/2.9 in a quad telephoto system with a 10 MP sensor' },
          { label: 'Front', value: '12 MP' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Capacity', value: '5,000 mAh' },
          { label: 'Wired charging', value: 'Super Fast Charging 3.0 up to 60 W' },
          { label: 'Wireless charging', value: 'Super Fast Wireless Charging up to 25 W' },
          { label: 'Reverse charging', value: 'Wireless PowerShare' },
        ],
      },
      {
        group: 'Build and durability',
        rows: [
          { label: 'Frame', value: 'Armor Aluminum' },
          { label: 'Glass', value: 'Corning Gorilla Armor 2 on the front and back, as Samsung names it' },
          { label: 'Water and dust resistance', value: 'IP68' },
          { label: 'Thickness', value: '7.9 mm as published on Samsung\u2019s US pages' },
          {
            label: 'Not published by Samsung US',
            value: 'The phone\u2019s weight and full dimensions are not stated on the US pages for this model',
          },
        ],
      },
      {
        group: 'S Pen and Galaxy AI',
        rows: [
          { label: 'S Pen', value: "Included; Samsung states it does not support Bluetooth or Air Actions" },
          { label: 'Now Brief', value: 'Listed by Samsung among the Galaxy AI features' },
          { label: 'Now Nudge', value: 'Listed by Samsung among the Galaxy AI features' },
          { label: 'Photo Assist', value: 'Yes' },
          { label: 'Creative Studio', value: 'Yes' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Samsung does not publish the phone weight or full dimensions on the US pages for this model, so neither is listed here.',
          'Samsung describes an Armor Aluminum frame; it does not identify the S26 Ultra frame as titanium.',
          'The exact pixel resolution is not published on the US pages reviewed, so this sheet says QHD+, as Samsung does.',
          'Samsung states the S Pen does not support Bluetooth or Air Actions, so remote shutter and gesture control are out.',
          'Battery capacity and charging figures are Samsung ratings rather than independent measurements.',
        ],
      },
    ],
  },

  // ── Standalone entries (batch 2) ─────────────────────────────────────────
  'honor-robot-phone': {
    slug: 'honor-robot-phone',
    displayName: 'HONOR Robot Phone',
    status: 'available',
    product: {
      name: 'HONOR Robot Phone',
      category: 'Smartphones',
      categorySlug: 'smartphones',
      buyUrl: 'https://amzn.to/3WrnWlC',
      brand: 'HONOR',
      description:
        "HONOR's Robot Phone mounts a motorised 4-DoF gimbal camera on the back of a 6.31-inch handset, alongside a 200 MP main camera, a 200 MP periscope telephoto and a 7,060 mAh battery with 120 W charging.",
      features: [
        'Motorised 4-DoF gimbal camera with 3-axis mechanical stabilisation',
        '6.31-inch LTPO OLED at 1-120 Hz with a 6,800-nit peak brightness',
        '200 MP gimbal main camera and a 200 MP periscope telephoto',
        '7,060 mAh battery with 120 W wired and 50 W wireless HONOR SuperCharge',
        'MagicOS 10 on Android 16, with YOYO Robot Mode gestures',
      ],
    },
    // HONOR's own product and specification pages, including the China
    // specification page that carries the resolution, dimensions, weight and
    // IP rating, plus HONOR's launch announcement for the date and market.
    specSource:
      "HONOR's official Robot Phone product and specification pages (global and China) and HONOR's Robot Phone launch announcement, together with HONOR's official market and update pages — checked against HONOR's own pages in October 2026",
    metaDescription:
      'HONOR Robot Phone spec sheet: a motorised 4-DoF gimbal camera, a 6.31-inch 120 Hz LTPO OLED display, 200 MP cameras and a 7,060 mAh battery.',
    images: [
      '/product-images/honor-robot-phone-rear-view.webp',
      '/product-images/honor-robot-phone-robotic-camera-close-up.webp',
      '/product-images/honor-robot-phone-two-units.webp',
      '/product-images/honor-robot-phone-silver-pair.webp',
      '/product-images/honor-robot-phone-camera-arm.webp',
    ],
    highlights: [
      { label: 'Display', value: '6.31-inch LTPO OLED' },
      { label: 'Gimbal camera', value: '200 MP, 4-DoF' },
      { label: 'Telephoto', value: '200 MP, 2.7x optical' },
      { label: 'Battery', value: '7,060 mAh' },
      { label: 'Charging', value: '120 W wired' },
    ],
    keySpecs: [
      { label: 'Display', value: '6.31-inch LTPO OLED, 1216 x 2640, 1-120 Hz' },
      { label: 'Processor', value: 'Snapdragon 8 Elite Gen 5' },
      { label: 'Memory and storage', value: '12 GB + 512 GB, or 16 GB + 1 TB' },
      {
        label: 'Rear cameras',
        value: '200 MP gimbal main, 50 MP ultra wide and a 200 MP periscope telephoto',
      },
      { label: 'Robotic camera', value: '4-DoF motorised arm with 3-axis mechanical stabilisation' },
      { label: 'Front camera', value: '50 MP wide' },
      { label: 'Battery', value: '7,060 mAh' },
      { label: 'Charging', value: '120 W wired and 50 W wireless HONOR SuperCharge' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'HONOR' },
      { label: 'Model', value: 'Robot Phone' },
      { label: 'Announced', value: '12 August 2026, per HONOR' },
      {
        label: 'Sales market',
        value: 'China, per HONOR\u2019s own store and launch announcement',
      },
      { label: 'Dimensions', value: '151.43 x 72.86 x 9.59 mm' },
      { label: 'Weight', value: 'About 248 g including the battery' },
      { label: 'Water and dust', value: 'IP54' },
      { label: 'Operating system', value: 'MagicOS 10 based on Android 16' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '6.31 inches' },
          { label: 'Panel', value: 'LTPO OLED' },
          { label: 'Resolution', value: '1216 x 2640, FHD+ as HONOR lists it' },
          { label: 'Refresh rate', value: 'Adaptive 1-120 Hz' },
          { label: 'Peak brightness', value: '6,800 nits' },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          { label: 'Processor', value: 'Snapdragon 8 Elite Gen 5 Mobile Platform' },
          { label: 'Memory', value: '12 GB or 16 GB' },
          { label: 'Storage', value: '512 GB or 1 TB' },
        ],
      },
      {
        group: 'Camera system',
        rows: [
          {
            label: 'Gimbal main camera',
            value: '200 MP, 1/1.28-inch sensor, f/1.6, optical image stabilisation',
          },
          { label: 'Ultra wide', value: '50 MP, f/2.0, 122-degree field of view' },
          {
            label: 'Periscope telephoto',
            value: '200 MP, 1/1.4-inch sensor, f/2.6, 2.7x optical zoom and optical image stabilisation',
          },
          { label: 'Digital zoom', value: 'Up to 200x, as HONOR lists it' },
          { label: 'Front camera', value: '50 MP wide, f/2.0, up to a 90-degree field of view' },
        ],
      },
      {
        group: 'Robotic camera',
        rows: [
          { label: 'Degrees of freedom', value: '4-DoF motorised movement' },
          { label: 'Stabilisation', value: '3-axis mechanical gimbal stabilisation' },
          { label: 'HONOR\u2019s name for it', value: 'Titanium Agile Gimbal' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Capacity', value: '7,060 mAh' },
          { label: 'Wired charging', value: '120 W HONOR SuperCharge' },
          { label: 'Wireless charging', value: '50 W HONOR SuperCharge' },
        ],
      },
      {
        group: 'Build',
        rows: [
          { label: 'Dimensions', value: '151.43 x 72.86 x 9.59 mm' },
          { label: 'Weight', value: 'About 248 g including the battery' },
          { label: 'Water and dust resistance', value: 'IP54' },
        ],
      },
      {
        group: 'Software and AI',
        rows: [
          { label: 'Operating system', value: 'MagicOS 10 based on Android 16' },
          { label: 'YOYO Robot Mode', value: 'Listed by HONOR with multimodal perception and gesture recognition' },
          { label: 'Subject tracking', value: 'AI subject tracking and voice-source localisation' },
          { label: 'Gestures', value: 'Hands-free gesture controls' },
          { label: 'Camera features', value: 'Camera Agent, Magic Pose and AI-assisted composition' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'HONOR publishes no Robot Phone-specific operating-system or security-update commitment; its seven-year announcement covers the Magic series, not this model.',
          'The IP54 rating HONOR lists covers splashes rather than immersion.',
          'HONOR identifies China as the sales market for the Robot Phone, and no HONOR US sales page for it was found.',
          'The zoom figures are HONOR\u2019s own: 2.7x optical on the periscope telephoto and up to 200x digital.',
          'Battery capacity and charging wattages are HONOR ratings rather than independent measurements.',
        ],
      },
    ],
  },

  'apple-iphone-17-pro-max': {
    slug: 'apple-iphone-17-pro-max',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$1,289',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Apple iPhone 17 Pro Max',
    status: 'available',
    product: {
      name: 'Apple iPhone 17 Pro Max',
      category: 'Smartphones',
      categorySlug: 'smartphones',
      buyUrl: 'https://amzn.to/4jieTwY',
      brand: 'Apple',
      description:
        "Apple's 2025 flagship: a 6.9-inch Super Retina XDR OLED display at up to 120 Hz, the A19 Pro chip, a 48 MP Pro Fusion camera system with 8x optical-quality zoom and up to 39 hours of video playback.",
      features: [
        '6.9-inch OLED Super Retina XDR at up to 120 Hz with an Always-On display',
        'A19 Pro with a 6-core CPU, 6-core GPU and 16-core Neural Engine',
        '48 MP Pro Fusion camera system with 8x optical-quality zoom',
        'Up to 39 hours of video playback, per Apple',
        'IP68 to 6 metres, in an aluminum unibody with Ceramic Shield 2',
      ],
    },
    // Apple's own technical-specifications page for this model on Apple
    // Support, Apple's launch announcement, and Apple's current line-up page
    // (which no longer lists it) for the availability note.
    specSource:
      "Apple's iPhone 17 Pro Max technical specifications on Apple Support, Apple's September 2025 launch announcement for the iPhone 17 Pro and iPhone 17 Pro Max, and Apple's current iPhone line-up page — checked against Apple's own pages in October 2026",
    metaDescription:
      'iPhone 17 Pro Max spec sheet: a 6.9-inch 120 Hz display, the A19 Pro chip, a 48 MP Pro Fusion camera system and up to 39 hours of video playback.',
    images: [
      '/product-images/apple-iphone-17-pro-max-colours.webp',
      '/product-images/apple-iphone-17-pro-max-orange-and-front.webp',
      '/product-images/apple-iphone-17-pro-max-camera-array.webp',
      '/product-images/apple-iphone-17-pro-max-in-hand.webp',
      '/product-images/apple-iphone-17-pro-max-control-center.webp',
      '/product-images/apple-iphone-17-pro-max-live-translation-call.webp',
      '/product-images/apple-iphone-17-pro-max-home-screen.webp',
      '/product-images/apple-iphone-17-pro-max-app-icons.webp',
    ],
    highlights: [
      { label: 'Display', value: '6.9-inch OLED' },
      { label: 'Chip', value: 'A19 Pro' },
      { label: 'Main camera', value: '48 MP' },
      { label: 'Zoom', value: '8x optical-quality' },
      { label: 'Video playback', value: 'Up to 39 h' },
    ],
    keySpecs: [
      { label: 'Display', value: '6.9-inch OLED Super Retina XDR, 2868 x 1320 at 460 ppi' },
      { label: 'Refresh rate', value: 'ProMotion, adaptive up to 120 Hz, with an Always-On display' },
      { label: 'Chip', value: 'A19 Pro, 6-core CPU, 6-core GPU and 16-core Neural Engine' },
      { label: 'Storage', value: '256 GB, 512 GB, 1 TB or 2 TB' },
      { label: 'Rear cameras', value: '48 MP Fusion Main, 48 MP Fusion Ultra Wide and 48 MP Fusion Telephoto' },
      { label: 'Front camera', value: '18 MP Center Stage with autofocus' },
      { label: 'Battery', value: 'Up to 39 hours of video playback, per Apple' },
      { label: 'Charging', value: 'Up to 50% in 20 minutes with a 40 W-or-higher adapter' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Apple' },
      { label: 'Model', value: 'iPhone 17 Pro Max' },
      { label: 'Weight', value: '233 g (8.22 oz)' },
      { label: 'Dimensions', value: '163.4 x 78.0 x 8.75 mm' },
      { label: 'Materials', value: 'Aluminum unibody, Ceramic Shield 2 front and Ceramic Shield back' },
      {
        label: 'Thermal design',
        value: 'Apple-designed vapor chamber laser-welded into the aluminum chassis',
      },
      { label: 'SIM', value: 'US models use dual eSIM and do not take a physical SIM card' },
      { label: 'Water and dust resistance', value: 'IP68, to a maximum depth of 6 metres for up to 30 minutes' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '6.9 inches diagonally' },
          { label: 'Type', value: 'OLED Super Retina XDR, all-screen' },
          { label: 'Resolution', value: '2868 x 1320 at 460 ppi' },
          { label: 'Refresh rate', value: 'ProMotion with adaptive rates up to 120 Hz' },
          { label: 'Always-On display', value: 'Yes' },
        ],
      },
      {
        group: 'Performance',
        rows: [
          {
            label: 'Chip',
            value: 'A19 Pro, 6-core CPU with 2 performance and 4 efficiency cores',
          },
          { label: 'Graphics', value: '6-core GPU with Neural Accelerators' },
          { label: 'Neural Engine', value: '16-core' },
          { label: 'Ray tracing', value: 'Hardware-accelerated, per Apple' },
          {
            label: 'Sustained performance',
            value: 'Apple attributes up to 40% better sustained performance than the previous generation to the chip and vapor chamber',
          },
        ],
      },
      {
        group: 'Cameras',
        rows: [
          {
            label: 'Fusion Main',
            value: '48 MP, 24 mm, f/1.78, second-generation sensor-shift stabilisation',
          },
          { label: 'Fusion Ultra Wide',
            value: '48 MP, 13 mm, f/2.2, 120-degree field of view' },
          {
            label: 'Fusion Telephoto',
            value: '48 MP, 100 mm (4x), f/2.8, tetraprism design with 3D sensor-shift stabilisation',
          },
          {
            label: 'Zoom',
            value: '8x optical-quality in, 2x optical out, a 16x optical-quality range and up to 40x digital',
          },
          { label: 'Front camera', value: '18 MP Center Stage, f/1.9, autofocus with Focus Pixels' },
        ],
      },
      {
        group: 'Video and audio',
        rows: [
          {
            label: '4K Dolby Vision',
            value: '24, 25, 30, 60, 100 or 120 fps on the Fusion Main camera',
          },
          { label: 'Slo-mo', value: '1080p up to 240 fps and 4K Dolby Vision up to 120 fps' },
          {
            label: 'ProRes',
            value: 'Up to 4K at 120 fps with external recording, plus ProRes RAW',
          },
          { label: 'Other video', value: 'Cinematic mode up to 4K at 30 fps and Action mode up to 2.8K at 60 fps' },
          {
            label: 'Audio playback hours',
            value: 'Not stated by Apple on the US technology-specifications page for this model',
          },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Video playback', value: 'Up to 39 hours, per Apple' },
          { label: 'Streamed video playback', value: 'Up to 35 hours, per Apple' },
          {
            label: 'Wired charging',
            value: 'Up to 50% in 20 minutes with a 40 W-or-higher adapter and a USB-C cable',
          },
          {
            label: 'Wireless charging',
            value: 'Up to 25 W with MagSafe or Qi2, or up to 50% in 30 minutes on MagSafe with a 30 W-or-higher adapter',
          },
        ],
      },
      {
        group: 'Build and durability',
        rows: [
          { label: 'Frame', value: 'Aluminum unibody' },
          { label: 'Glass', value: 'Ceramic Shield 2 on the front and Ceramic Shield on the back' },
          {
            label: 'Water and dust resistance',
            value: 'IP68 under IEC 60529, to a maximum depth of 6 metres for up to 30 minutes',
          },
          { label: 'Weight', value: '233 g (8.22 oz)' },
          { label: 'Dimensions', value: '163.4 x 78.0 x 8.75 mm' },
        ],
      },
      {
        group: 'Connectivity',
        rows: [
          { label: 'Port', value: 'USB-C with USB 3 support up to 10 Gb/s, plus DisplayPort' },
          { label: 'Wi-Fi', value: 'Wi-Fi 7 (802.11be) with 2x2 MIMO' },
          { label: 'Bluetooth', value: 'Bluetooth 6' },
          { label: 'Cellular', value: '5G including sub-6GHz and mmWave, per Apple' },
          { label: 'SIM', value: 'Dual eSIM on US models, with no physical SIM card slot' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Apple\u2019s current iPhone line-up page does not include the iPhone 17 Pro Max, so Apple no longer presents it as a current model.',
          'Apple publishes no audio-playback hour figure for this model on the US technology-specifications page.',
          'US models use dual eSIM and are not compatible with physical SIM cards, per Apple.',
          'Apple describes Apple Intelligence as beta and notes that feature and language availability may vary.',
          'Battery hours and charging times are Apple ratings under set conditions rather than independent measurements.',
        ],
      },
    ],
  },

  'vivo-x300-pro': {
    slug: 'vivo-x300-pro',
    // Priced per configuration, kept exactly as the owner typed it (approximate
    // figures with their ranges), with the Amazon US listing as its own row.
    priceBox: {
      label: 'Prices by configuration',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
      rows: [
        { label: '12GB RAM + 256GB', amount: 'around $779 - $869' },
        { label: '12GB RAM + 256GB (Amazon US listing)', amount: 'around $1,099' },
        { label: '16GB RAM + 512GB', amount: 'around $899 - $1,018' },
        { label: '16GB RAM + 1TB', amount: 'around $979' },
      ],
    },
    displayName: 'vivo X300 Pro',
    status: 'available',
    product: {
      name: 'vivo X300 Pro',
      category: 'Smartphones',
      categorySlug: 'smartphones',
      buyUrl: 'https://amzn.to/4jV4GXs',
      brand: 'vivo',
      description:
        "vivo's camera-led flagship: a 6.78-inch AMOLED display at up to 120 Hz, a MediaTek Dimensity 9500, a 200 MP ZEISS APO telephoto and a 6,510 mAh battery with 90 W charging.",
      features: [
        '6.78-inch AMOLED with an LTPO 1-120 Hz refresh rate',
        'MediaTek Dimensity 9500 with 16 GB of LPDDR5X Ultra memory',
        '200 MP ZEISS APO telephoto with 3.5x optical zoom',
        '6,510 mAh battery with 90 W wired and 40 W wireless FlashCharge',
        'IP68 and IP69 ratings',
      ],
    },
    // vivo's own specification pages. The global and India pages carry the
    // 6,510 mAh battery figure and vivo states it applies to "Overseas (except
    // Europe)"; the Europe page publishes 5,440 mAh, and both are recorded
    // rather than averaged.
    specSource:
      "vivo's official X300 Pro product and specification pages for the global, India and Europe markets, together with vivo's official country/region selector and international-warranty page — checked against vivo's own pages in October 2026",
    metaDescription:
      'vivo X300 Pro spec sheet: a 6.78-inch 120 Hz AMOLED display, a Dimensity 9500, a 200 MP ZEISS telephoto and a 6,510 mAh battery with 90 W charging.',
    images: [
      '/product-images/vivo-x300-pro-box-and-phone.webp',
      '/product-images/vivo-x300-pro-rear-camera.webp',
      '/product-images/vivo-x300-pro-camera-module.webp',
      '/product-images/vivo-x300-pro-box-contents.webp',
    ],
    highlights: [
      { label: 'Display', value: '6.78-inch AMOLED' },
      { label: 'Chip', value: 'Dimensity 9500' },
      { label: 'Telephoto', value: '200 MP ZEISS' },
      { label: 'Battery', value: '6,510 mAh' },
      { label: 'Charging', value: '90 W wired' },
    ],
    keySpecs: [
      { label: 'Display', value: '6.78-inch AMOLED, 2800 x 1260, LTPO 1-120 Hz' },
      { label: 'Chipset', value: 'MediaTek Dimensity 9500' },
      { label: 'Memory and storage', value: '16 GB of RAM with 512 GB of storage' },
      {
        label: 'Rear cameras',
        value: '50 MP main, 50 MP ultra wide and a 200 MP ZEISS APO telephoto',
      },
      { label: 'Front camera', value: '50 MP with autofocus' },
      { label: 'Battery', value: '6,510 mAh typical outside Europe, per vivo' },
      { label: 'Charging', value: '90 W wired FlashCharge and 40 W wireless' },
      { label: 'Durability', value: 'IP68 and IP69' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'vivo' },
      { label: 'Model', value: 'X300 Pro' },
      { label: 'Dimensions', value: '161.98 x 75.48 x 7.99 mm' },
      { label: 'Weight', value: '226 g' },
      { label: 'Operating system', value: 'OriginOS 6, based on Android 16' },
      { label: 'Fingerprint sensor', value: '3D ultrasonic' },
      {
        label: 'Sales markets',
        value: 'vivo\u2019s country selector does not list the United States',
      },
      { label: 'Expandable storage', value: 'Not supported, per vivo' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '6.78 inches' },
          { label: 'Panel', value: 'AMOLED' },
          { label: 'Resolution', value: '2800 x 1260 at 452 ppi' },
          { label: 'Refresh rate', value: 'LTPO, adaptive 1-120 Hz' },
          { label: 'Peak brightness', value: '4,500 nits local peak' },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          { label: 'Chipset', value: 'MediaTek Dimensity 9500, 8-core CPU' },
          { label: 'Memory', value: '16 GB LPDDR5X Ultra' },
          { label: 'Storage', value: '512 GB UFS 4.1' },
          { label: 'Expandable storage', value: 'Not supported, per vivo' },
        ],
      },
      {
        group: 'Cameras',
        rows: [
          {
            label: 'Main',
            value: '50 MP Sony LYT-828, f/1.57, optical image stabilisation, ZEISS Gimbal-Grade',
          },
          { label: 'Ultra wide', value: '50 MP JN1, f/2.0, autofocus, 119 degrees' },
          {
            label: 'Telephoto',
            value: '200 MP HPB, f/2.67, autofocus, optical image stabilisation, ZEISS APO',
          },
          { label: 'Optical zoom', value: '3.5x on the telephoto, as vivo states' },
          { label: 'Front', value: '50 MP JN1, f/2.0, autofocus, 92 degrees, ZEISS' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Capacity', value: '6,510 mAh typical' },
          {
            label: 'Region note from vivo',
            value: 'vivo states the 6,510 mAh figure applies to Overseas (except Europe); its Europe page lists 5,440 mAh typical',
          },
          { label: 'Wired charging', value: '90 W FlashCharge' },
          { label: 'Wireless charging', value: '40 W' },
        ],
      },
      {
        group: 'Build',
        rows: [
          { label: 'Dimensions', value: '161.98 x 75.48 x 7.99 mm' },
          { label: 'Weight', value: '226 g' },
          { label: 'Water and dust resistance', value: 'IP68 and IP69' },
        ],
      },
      {
        group: 'Software and connectivity',
        rows: [
          { label: 'Operating system', value: 'OriginOS 6, based on Android 16' },
          { label: 'Wi-Fi', value: 'Wi-Fi 6 and Wi-Fi 7' },
          { label: 'Bluetooth', value: 'Bluetooth 6.0' },
          { label: 'Port', value: 'USB 3.2 Gen 1' },
          { label: 'Fingerprint sensor', value: '3D ultrasonic' },
          { label: 'Infrared blaster', value: 'Included' },
          { label: 'Hi-Fi audio', value: 'Not supported, per vivo' },
          { label: 'FM radio', value: 'Not supported, per vivo' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'vivo\u2019s official country selector does not list the United States, and no vivo US sales or support listing for the X300 Pro was found.',
          'vivo publishes two different battery figures by region rather than one: 6,510 mAh for markets outside Europe and 5,440 mAh on its Europe page.',
          'vivo does not publish a speaker configuration for this model, so no speaker row is listed here.',
          'Storage is not expandable, per vivo, and the pages reviewed list only 16 GB with 512 GB.',
          'vivo states that analogue earphones need a separately purchased USB-C adapter with a built-in DAC.',
        ],
      },
    ],
  },

  'apple-ipad-air-11-m3': {
    slug: 'apple-ipad-air-11-m3',
    // Priced per storage variant, all Wi-Fi models: one row each.
    priceBox: {
      label: 'Prices by capacity (Wi-Fi)',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
      rows: [
        { label: '128GB', amount: '$749' },
        { label: '256GB', amount: '$849' },
        { label: '512GB', amount: '$1,049' },
        { label: '1TB', amount: '$1,349' },
      ],
    },
    displayName: 'Apple iPad Air 11 (M3)',
    status: 'available',
    product: {
      name: 'Apple iPad Air 11-inch (M3)',
      category: 'Laptops & PCs',
      categorySlug: 'laptops',
      buyUrl: 'https://amzn.to/4ilnCNV',
      brand: 'Apple',
      description:
        "The 11-inch iPad Air built on Apple's M3 chip, with a Liquid Retina display, 8 GB of memory, support for Apple Pencil Pro and Magic Keyboard, and a landscape 12 MP Center Stage front camera.",
      features: [
        '11-inch Liquid Retina display at 2360 x 1640 and 500 nits',
        'Apple M3 with an 8-core CPU, 9-core GPU and 16-core Neural Engine',
        '8 GB of memory and storage from 128 GB up to 1 TB',
        'Apple Pencil Pro and Apple Pencil (USB-C) support',
        'Landscape 12 MP Center Stage front camera',
      ],
    },
    // Apple's own technical-specifications page for the M3 iPad Air on Apple
    // Support, plus Apple's March 2025 announcement for the release date, the
    // storage tiers, the colours and iPadOS 18 at launch.
    specSource:
      "Apple's 11-inch iPad Air (M3) technical specifications on Apple Support and Apple's March 2025 iPad Air with M3 announcement — checked against Apple's own pages in October 2026",
    metaDescription:
      'iPad Air 11-inch (M3) spec sheet: a 2360 x 1640 Liquid Retina display, the M3 chip, Apple Pencil Pro support and up to 10 hours of battery life.',
    images: [
      '/product-images/apple-ipad-air-11-m3-display.webp',
      '/product-images/apple-ipad-air-11-m3-gray-front-and-back.webp',
      '/product-images/apple-ipad-air-11-m3-gold-front-and-back.webp',
      '/product-images/apple-ipad-air-11-m3-blue.webp',
      '/product-images/apple-ipad-air-11-m3-purple.webp',
      '/product-images/apple-ipad-air-11-m3-space-gray.webp',
      '/product-images/apple-ipad-air-11-m3-starlight.webp',
      '/product-images/apple-ipad-air-11-m3-purple-display.webp',
    ],
    highlights: [
      { label: 'Display', value: '11-inch Liquid Retina' },
      { label: 'Chip', value: 'Apple M3' },
      { label: 'Memory', value: '8 GB' },
      { label: 'Storage', value: '128 GB to 1 TB' },
      { label: 'Battery', value: 'Up to 10 h' },
    ],
    keySpecs: [
      { label: 'Display', value: '11-inch Liquid Retina, 2360 x 1640 at 264 ppi and 500 nits' },
      { label: 'Chip', value: 'Apple M3 with an 8-core CPU, 9-core GPU and 16-core Neural Engine' },
      { label: 'Memory', value: '8 GB' },
      { label: 'Storage', value: '128 GB, 256 GB, 512 GB or 1 TB' },
      { label: 'Rear camera', value: '12 MP Wide, f/1.8, with 4K video recording' },
      { label: 'Front camera', value: 'Landscape 12 MP Center Stage, f/2.0' },
      { label: 'Battery', value: '28.93 Wh, up to 10 hours of web surfing or video' },
      { label: 'Weight', value: '460 g (1.01 lb)' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Apple' },
      { label: 'Model', value: 'iPad Air 11-inch (M3)' },
      { label: 'Introduced', value: '4 March 2025, arriving 12 March 2025 per Apple' },
      { label: 'Colours', value: 'Blue, purple, starlight and space gray' },
      { label: 'Apple Pencil', value: 'Apple Pencil Pro and Apple Pencil (USB-C)' },
      { label: 'Keyboard', value: 'Magic Keyboard for iPad Air' },
      { label: 'Touch ID', value: 'Built into the top button' },
      { label: 'Operating system at launch', value: 'iPadOS 18' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: 'Marketed as 11 inches; Apple lists 10.86 inches diagonally as a rectangle' },
          { label: 'Type', value: 'Liquid Retina, LED-backlit Multi-Touch with IPS' },
          { label: 'Resolution', value: '2360 x 1640 at 264 ppi' },
          { label: 'Brightness', value: '500 nits' },
          { label: 'Extras', value: 'P3 wide colour, True Tone, full lamination and antireflective coating' },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          { label: 'Chip', value: 'Apple M3' },
          { label: 'CPU', value: '8-core, with 4 performance and 4 efficiency cores' },
          { label: 'GPU', value: '9-core' },
          { label: 'Neural Engine', value: '16-core' },
          { label: 'Memory', value: '8 GB' },
          { label: 'Storage', value: '128 GB, 256 GB, 512 GB or 1 TB' },
        ],
      },
      {
        group: 'Cameras',
        rows: [
          { label: 'Rear', value: '12 MP Wide, f/1.8' },
          { label: 'Rear video', value: '4K at 24, 25, 30 or 60 fps, and 1080p slo-mo at 120 or 240 fps' },
          {
            label: 'Front',
            value: 'Landscape 12 MP Center Stage, f/2.0, with 1080p video at 25, 30 or 60 fps',
          },
          {
            label: 'Front camera position',
            value: 'On the right of the display in landscape, per Apple\u2019s connector diagram',
          },
        ],
      },
      {
        group: 'Pencil and keyboard',
        rows: [
          { label: 'Apple Pencil Pro', value: 'Supported' },
          { label: 'Apple Pencil (USB-C)', value: 'Supported' },
          { label: 'Keyboard', value: 'Magic Keyboard for iPad Air' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Battery', value: 'Built-in 28.93-watt-hour rechargeable lithium-polymer' },
          {
            label: 'Web surfing or video',
            value: 'Up to 10 hours on Wi-Fi, per Apple',
          },
          { label: 'Cellular browsing', value: 'Up to 9 hours on Wi-Fi + Cellular models, per Apple' },
          { label: 'In the box', value: 'A 20 W USB-C power adapter, per Apple\u2019s specification page' },
        ],
      },
      {
        group: 'Connectivity',
        rows: [
          { label: 'Wi-Fi', value: 'Wi-Fi 6E (802.11ax) with 2x2 MIMO' },
          { label: 'Bluetooth', value: 'Bluetooth 5.3' },
          { label: 'Port', value: 'USB-C with USB 3 support up to 10 Gb/s' },
          { label: 'Touch ID', value: 'In the top button' },
        ],
      },
      {
        group: 'Build',
        rows: [
          { label: 'Dimensions', value: '247.6 x 178.5 x 6.1 mm' },
          { label: 'Weight', value: '460 g (1.01 lb), for both Wi-Fi and cellular models per Apple' },
          { label: 'Colours', value: 'Blue, purple, starlight and space gray' },
          {
            label: 'Water and dust resistance',
            value: 'Apple states no water or dust rating for this model',
          },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Apple\u2019s current iPad Air product page promotes the M4 generation, so the M3 model this sheet describes is no longer the current generation on Apple\u2019s site.',
          'Apple lists a 20 W USB-C power adapter in the box and states no faster-charging figure on the technical-specifications page.',
          'Apple publishes no water or dust resistance rating for the iPad Air.',
          'The 10-hour battery figure is Apple\u2019s own web-surfing and video rating rather than an independent measurement.',
          'The display measures 10.86 inches diagonally as a rectangle, which Apple markets as 11 inches.',
        ],
      },
    ],
  },

  // ── Announcement-only entry ───────────────────────────────────────────────
  // Apple HomeView is not sold by this store and Apple does not sell it through
  // Amazon, so this entry is INFORMATIONAL: no Amazon buy link and no affiliate
  // disclosure on the page. Its `officialBuy` link goes to Apple's own US store
  // instead — a plain outbound link, not an affiliate one (owner decision,
  // 2026-11-13). Two things follow from that and are deliberate, not oversights:
  // - No rating and no review count: there is no listing to take one from, and
  //   the page must never present Amazon's or anyone else's figures as ours.
  // - The page's one price lives in `priceBox`: Apple's own announced US
  //   figures, typed in from Apple's pages with a source and an `asOf` date. It
  //   is a launch price, not a live or falling one, and the guide below quotes
  //   the same dated figures in prose. A page with a price box may carry no
  //   Amazon link, and this one has none.
  'apple-homeview-smart-display': {
    slug: 'apple-homeview-smart-display',
    displayName: 'Apple HomeView',
    status: 'upcoming',
    informational: true,
    // The gallery note. Its wording names Apple and its announcement date, which
    // is why it lives here rather than in the shared component.
    illustrationNote:
      'The images above are illustrations based on the design Apple announced on October 13, 2026, not photographs of a shipping unit.',
    // The page's only price surface. Apple's own announced US figures, typed in
    // from Apple's pages and dated — never an Amazon price, and this entry has
    // no Amazon link, which the guard enforces in both directions.
    priceBox: {
      label: 'Apple’s announced US launch price',
      amount: '$299',
      asOf: '2026-10-19',
      source: 'Apple Newsroom and Apple’s buy page, October 2026',
      rows: [
        { label: 'HomeView (tabletop)', amount: '$299', note: 'No mount needed' },
        {
          label: 'HomeView (Wall Mounted) + Power Mount USB-C Wall Connector',
          amount: '$358.95',
        },
        { label: 'HomeView (Wall Mounted) + Power Mount AC Wired', amount: '$378.95' },
        {
          label: 'HomeView (Wall Mounted) + Power Mount PoE Wired',
          amount: '$428.95',
          note: 'Mount arrives early 2027',
        },
      ],
      note: 'Wall-mounted totals exclude the USB-C cable and the power adapter: Apple sells both separately and lists no price for either. Prices differ by country, and every figure is before tax and shipping.',
    },
    product: {
      name: 'Apple HomeView',
      category: 'Smart Home',
      categorySlug: 'smart-home',
      brand: 'Apple',
      // The ordering status is worded exactly as Apple's own buy page states it
      // on November 13, 2026: orders are taken there, with availability listed
      // as starting that day.
      description:
        'Apple\u2019s first smart display: a 7-inch Liquid Retina screen on a domed speaker base, or a flat wall-mounted panel, both powered by the A18 chip with Siri AI. Apple\u2019s buy page takes orders now and lists availability starting November 13, 2026.',
      // A standalone entry dates its own page: the sitemap reads this as the
      // page's `lastmod`. Bumped to 2026-11-13 when the Apple store button and
      // the current ordering status were added.
      addedAt: '2026-11-13',
      features: [
        '7-inch Liquid Retina display, 1088-by-1088 pixels at 220 ppi',
        'A18 chip with Secure Exclaves for camera and microphone data',
        'Siri AI, powered by Apple Intelligence',
        'Two models: a tabletop version on a domed base, or a wall-mounted panel',
        'Tabletop version in four colors, the wall-mounted version in two',
        'Available from Apple, with availability listed as starting November 13, 2026',
      ],
      altText:
        'Apple HomeView render: silver tabletop model with music playing on screen',
    },
    // Apple's own pages only. Every row below was read on one of them; nothing
    // is carried over from reporting or from memory. The US buy page was re-read
    // on November 13, 2026 for the current ordering status and colour list.
    specSource:
      "Apple's HomeView newsroom announcement, Apple's HomeView product and technical-specifications pages, Apple's US, Canadian, UK, Australian, Indian, New Zealand and Singapore buy pages, Apple's US HomeView buy page (re-read on November 13, 2026), and Apple's HomePod mini 2, Apple TV 4K and Home Collection announcements — all read on apple.com, most recently on November 13, 2026",
    // Apple's own US store. A plain outbound link, NOT an affiliate link: the
    // page renders it with rel="noopener" and no Associates disclosure, and the
    // Amazon button logic never sees it (see QuickLookOfficialBuy).
    officialBuy: {
      label: 'Buy on Apple.com',
      url: 'https://www.apple.com/shop/buy-home/apple-homeview',
      note: 'Opens Apple’s US store in a new tab.',
    },
    metaTitle: 'Apple HomeView Dimensions, Specs & Buying Guide',
    metaDescription:
      'Apple HomeView spec sheet: the 7-inch Liquid Retina display, A18 chip, Siri AI, colors, dimensions and what the wall-mounted model needs.',
    // Position-matched to `images` below, and written while looking at each
    // file. They are renders — Apple has published no photographs these could
    // copy — so the wording says "render" and names only what the picture shows.
    imageAlts: [
      'Apple HomeView tabletop in Silver, render',
      'Apple HomeView tabletop in Starlight, render',
      'Apple HomeView tabletop in Rose Pink, render',
      'Apple HomeView tabletop in Space Gray, render',
      'Apple HomeView wall-mounted in Silver, render',
      'Apple HomeView wall-mounted in Space Gray, render',
    ],
    images: [
      '/product-images/apple-homeview-silver.webp',
      '/product-images/apple-homeview-starlight.webp',
      '/product-images/apple-homeview-rose-pink.webp',
      '/product-images/apple-homeview-space-gray.webp',
      '/product-images/apple-homeview-wall-mounted-silver.webp',
      '/product-images/apple-homeview-wall-mounted-space-gray.webp',
    ],
    highlights: [
      { label: 'Display', value: '7-inch Liquid Retina' },
      { label: 'Chip', value: 'A18' },
      { label: 'Camera', value: '12MP Center Stage' },
      { label: 'Wireless', value: 'Wi-Fi 6E, BT 6.0, Thread' },
      { label: 'Availability', value: 'From November 13' },
    ],
    // The chips choose which of the six renders above is shown (variantImages
    // below); they never change a figure, so the price box is untouched.
    // Wall-mounted availability re-checked on apple.com on October 21, 2026:
    // the wall-mounted model comes in Silver and Space Gray only.
    variants: [
      {
        label: 'Model',
        options: [
          { label: 'HomeView', note: 'Tabletop: domed speaker base, cable and 30W adapter in the box' },
          { label: 'HomeView (Wall Mounted)', note: 'Flat panel: mount, cable and adapter sold separately' },
        ],
      },
      {
        label: 'Color',
        // One caption for the whole dimension: the old per-option notes
        // ("Both models") were wrong once the model could be wall-mounted.
        note: 'Tabletop: 4 colors. Wall mounted: Space Gray and Silver.',
        options: [
          { label: 'Silver' },
          {
            label: 'Starlight',
            disabledWhen: { group: 'Model', options: ['HomeView (Wall Mounted)'] },
          },
          {
            label: 'Rose Pink',
            disabledWhen: { group: 'Model', options: ['HomeView (Wall Mounted)'] },
          },
          { label: 'Space Gray' },
        ],
      },
    ],
    // Owner's six files in "Apple HomeView Price, Release Date, Specs & Features",
    // each already on this page as the render of the same name. Key order follows
    // `variants`: Model, then Color.
    variantImages: {
      'HomeView + Silver': '/product-images/apple-homeview-silver.webp',
      'HomeView + Starlight': '/product-images/apple-homeview-starlight.webp',
      'HomeView + Rose Pink': '/product-images/apple-homeview-rose-pink.webp',
      'HomeView + Space Gray': '/product-images/apple-homeview-space-gray.webp',
      'HomeView (Wall Mounted) + Silver':
        '/product-images/apple-homeview-wall-mounted-silver.webp',
      'HomeView (Wall Mounted) + Space Gray':
        '/product-images/apple-homeview-wall-mounted-space-gray.webp',
    },
    keySpecs: [
      { label: 'Display', value: '7-inch (diagonal) Liquid Retina, 1088-by-1088 pixels at 220 ppi' },
      { label: 'Chip', value: 'A18 chip with Secure Exclaves' },
      { label: 'Camera', value: '12MP Center Stage camera, \u0192/2.4 aperture' },
      { label: 'Speakers, tabletop', value: 'Two full-range drivers, a down-firing woofer and dual force-cancelling passive radiators' },
      { label: 'Speakers, wall mounted', value: 'Two custom full-range drivers, tuned for on-wall placement' },
      { label: 'Wireless', value: 'Wi-Fi 6E, Bluetooth 6.0 and Thread' },
      { label: 'Size', value: 'Tabletop: 5.73 in (14.55 cm), then 5.38–6.82 in and 3.78–5.13 in as Apple lists them; wall mounted: 5.73 in, 5.73 in and 0.39 in' },
      { label: 'Setup', value: 'Pairs with an iPhone on iOS 27.2 or an iPad on iPadOS 27.2' },
      { label: 'Power', value: 'Wired; USB-C, with the wall-mounted model requiring a separate adapter of at least 20W' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Apple' },
      { label: 'Models', value: 'Apple HomeView and Apple HomeView (Wall Mounted)' },
      { label: 'Weight, tabletop', value: '2.1 pounds (952 grams)' },
      { label: 'Weight, wall mounted', value: '0.63 pound (286 grams)' },
      { label: 'In the box, tabletop', value: 'HomeView, a 1.5 m USB-C cable, a 30W power adapter and documentation' },
      { label: 'In the box, wall mounted', value: 'HomeView (Wall Mounted) and documentation only' },
      { label: 'Product images', value: 'Illustrations based on Apple\u2019s announced design, not photographs' },
      { label: 'Last updated', value: 'November 13, 2026' },
    ],
    specs: [
      {
        group: 'Models and availability',
        rows: [
          { label: 'Models', value: 'Apple HomeView (tabletop) and Apple HomeView (Wall Mounted)' },
          { label: 'Announced', value: 'October 13, 2026' },
          { label: 'Availability', value: 'Beginning Friday, November 13, 2026' },
          { label: 'First-wave countries', value: 'Australia, Canada, India, New Zealand, the UK and the US, with Singapore pre-orders from October 15 and South Africa through Apple Authorized Resellers' },
          { label: 'Where to order', value: 'apple.com, the Apple Store app and select partners; Apple says all first-wave countries share the November 13 date' },
          { label: 'Not sold in', value: 'The European Union \u2014 Apple states Siri AI is currently unavailable in iOS in the EU' },
        ],
      },
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '7-inch (diagonal) Liquid Retina; Apple notes the measured diagonal is 6.98 inches' },
          { label: 'Type', value: 'LED backlit Multi-Touch display with IPS technology' },
          { label: 'Resolution', value: '1088-by-1088 pixels at 220 ppi' },
          { label: 'Brightness', value: '500 nits maximum, 0.3 nits minimum' },
          { label: 'Adaptive', value: 'True Tone and automatic brightness; the interface reveals more detail as you step closer' },
          { label: 'Coating', value: 'Fingerprint-resistant oleophobic coating' },
        ],
      },
      {
        group: 'Chip, camera and microphones',
        rows: [
          { label: 'Chip', value: 'A18 chip, with Secure Exclaves that process camera and microphone data' },
          { label: 'Camera', value: '12MP Center Stage camera, \u0192/2.4 aperture' },
          { label: 'Calls', value: 'FaceTime video and audio over Wi-Fi to any FaceTime-enabled device' },
          { label: 'Microphones', value: 'Four-microphone design for far-field Siri \u2014 front, left, right and rear' },
        ],
      },
      {
        group: 'Audio',
        rows: [
          { label: 'Tabletop speakers', value: 'Two custom full-range drivers in the display, a custom down-firing woofer and dual force-cancelling passive radiators in the base' },
          { label: 'Wall-mounted speakers', value: 'Two custom full-range drivers, with computational audio tuned for on-wall placement' },
          { label: 'Spatial Audio', value: 'Dolby Atmos for music and video' },
          { label: 'Tuning', value: 'Computational audio adjusts loudness and bass response in real time' },
          { label: 'Multiroom', value: 'AirPlay with HomePod, Apple TV 4K and compatible speakers' },
          { label: 'Sound recognition', value: 'Detects smoke and carbon monoxide alarm sounds and alerts your iPhone, iPad or Apple Watch' },
        ],
      },
      {
        group: 'Siri AI and users',
        rows: [
          { label: 'Assistant', value: 'Siri AI, powered by Apple Intelligence; hands-free with \u201CSiri\u201D or \u201CHey Siri\u201D' },
          { label: 'Without a paired device', value: 'Broad world knowledge, natural conversation and music discovery still work' },
          { label: 'Personal context', value: 'Needs an Apple Intelligence-enabled iPhone or iPad nearby' },
          { label: 'Recognized users', value: 'Up to six people, each with their own Home Screen apps and widgets' },
          { label: 'Faces', value: 'Photos, Flow and Snoopy, plus informative faces such as Calendar and Weather' },
          { label: 'Languages', value: 'Siri AI starts in English in the US, Australia, Canada, India, New Zealand, Singapore, South Africa and the UK; Canadian French arrives later by software update' },
        ],
      },
      {
        group: 'Smart home',
        rows: [
          { label: 'Home app', value: 'Built in and synced with your other Apple devices' },
          { label: 'Camera feeds', value: 'The Home Camera face streams up to nine video feeds at once' },
          { label: 'Secure Video', value: 'End-to-end encrypted recognition of people, familiar faces, pets, packages and vehicles with a supported iCloud+ subscription, plus video descriptions' },
          { label: 'Accessories', value: 'Works with Apple Home and Matter accessories, and with Apple Home Collection cameras, thermostats and a door lock, which arrive later' },
          { label: 'Installation', value: 'The tabletop model needs no installation; ADT professional installation is available for the wall-mounted model in most areas' },
        ],
      },
      {
        group: 'Wireless, sensors and power',
        rows: [
          { label: 'Wi-Fi', value: 'Wi-Fi 6E (802.11ax) with MIMO, simultaneous dual band and peer-to-peer discovery' },
          { label: 'Bluetooth', value: 'Bluetooth 6.0' },
          { label: 'Thread', value: 'Thread networking technology' },
          { label: 'Sensors', value: 'Ambient light, temperature and humidity, and an accelerometer' },
          { label: 'Line voltage', value: '100V to 240V AC, 50Hz to 60Hz' },
          { label: 'Tabletop power', value: 'USB-C, with a 1.5 m cable and a 30W adapter included' },
          { label: 'Wall-mounted power', value: 'USB-C, with the mount, the cable and an adapter of at least 20W each sold separately' },
        ],
      },
      {
        group: 'Dimensions and weight',
        rows: [
          { label: 'Dimensions', value: 'See “Apple HomeView dimensions and size” in the guide below: both models, in inches and centimetres, in the order Apple lists them' },
          { label: 'Weight, tabletop', value: '2.1 pounds (952 grams)' },
          { label: 'Weight, wall mounted', value: '0.63 pound (286 grams)' },
          { label: 'Operating range', value: '32 to 95 degrees F (0 to 35 degrees C), 5% to 90% relative humidity, tested up to 10,000 feet' },
        ],
      },
      {
        group: 'Apps and accessibility',
        rows: [
          { label: 'Built-in apps', value: 'Alarms, Calendar, FaceTime, Find My, Home, Intercom, Messages, Music, Podcasts, Reminders, Safari, Settings, Timers, Weather and World Clock' },
          { label: 'Apps from iPhone', value: 'Audiobooks, Classical Music, News and TV' },
          { label: 'Third-party apps', value: 'Compatible third-party audio and video apps run from the paired iPhone; Apple\u2019s specification page lists no App Store' },
          { label: 'Recipes', value: 'Safari pages convert into step-by-step cooking instructions' },
          { label: 'Handoff', value: 'Start a song, podcast, call, video or recipe on iPhone and continue on HomeView' },
          { label: 'Accessibility', value: 'VoiceOver, Zoom, Voice Control, Switch Control, AssistiveTouch, Real-Time Text, Live Speech, Live Captions, Siri and Dictation, Type to Siri, Vocal Shortcuts, and subtitles and closed captioning' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Apple HomeView is not available for sale in the European Union, because Apple states Siri AI is currently unavailable in iOS in the EU.',
          'The wall-mounted model ships without a mount, a USB-C cable or a power adapter \u2014 Apple says each is sold separately and that the adapter must be at least 20W.',
          'Personal context needs an Apple Intelligence-enabled iPhone or iPad; Apple states Siri AI ships in beta in HomeView software version 27.2 and that usage limits may apply.',
          'Apple\u2019s specification page lists no memory or storage figure for either model, so this sheet publishes none.',
          'Apple lists no Ultra Wideband chip: the published wireless set is Wi-Fi 6E, Bluetooth 6.0 and Thread.',
          'Apple publishes no water or dust resistance rating for HomeView.',
          'Snoopy, Flow and Photos are Apple\u2019s own names for the faces; Apple has not published a complete face list.',
        ],
      },
    ],
  },

  // ── Standalone entries, batch 3 ───────────────────────────────────────────
  // No price, no rating, no review count: the owner supplies those by hand and
  // the page must never guess them. Specs come only from the makers' own pages,
  // recorded in specSource, and anything they do not publish stays out.
  'asus-vivobook-15-x1504va': {
    slug: 'asus-vivobook-15-x1504va',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$589.21',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'ASUS Vivobook 15 (X1504VA)',
    status: 'available',
    product: {
      name: 'ASUS Vivobook 15 (X1504VA)',
      category: 'Laptops & PCs',
      categorySlug: 'laptops',
      brand: 'ASUS',
      buyUrl: 'https://amzn.to/4yoTZQH',
      description:
        "ASUS's 15.6-inch everyday laptop in the X1504VA build: a full-HD anti-glare display, 13th Gen Intel Core U-series processors, 16 GB of DDR4 memory and a 42 Wh battery in a 1.70 kg chassis.",
      features: [
        '15.6-inch FHD anti-glare display at 250 nits and 60 Hz',
        '13th Gen Intel Core i3, i5 or i7 U-series processors',
        '16 GB of DDR4 memory, expandable to a 16 GB maximum',
        '512 GB or 1 TB M.2 NVMe SSD',
        'Wi-Fi 6 and Bluetooth 5.2, with USB-C, HDMI and three USB-A ports',
        '720p HD camera with a privacy shutter',
      ],
    },
    specSource:
      "ASUS's Vivobook 15 (X1504) technical-specifications page on asus.com, which lists the X1504VA build alongside its other X1504 models — checked in October 2026",
    metaDescription:
      'ASUS Vivobook 15 X1504VA spec sheet: a 15.6-inch FHD anti-glare display, 13th Gen Intel Core options, 16 GB DDR4, Wi-Fi 6 and a 42 Wh battery.',
    images: [
      '/product-images/asus-vivobook-15-x1504va-cool-silver.webp',
      '/product-images/asus-vivobook-15-x1504va-quiet-blue.webp',
      '/product-images/asus-vivobook-15-x1504va-terra-cotta.webp',
    ],
    imageAlts: [
      'ASUS Vivobook 15 X1504VA laptop in Cool Silver',
      'ASUS Vivobook 15 X1504VA laptop in Quiet Blue',
      'ASUS Vivobook 15 X1504VA laptop in Terra Cotta',
    ],
    highlights: [
      { label: 'Display', value: '15.6-inch FHD' },
      { label: 'Processor', value: '13th Gen Core' },
      { label: 'Memory', value: '16 GB DDR4' },
      { label: 'Storage', value: '512 GB or 1 TB' },
      { label: 'Weight', value: '1.70 kg' },
    ],
    keySpecs: [
      { label: 'Display', value: '15.6-inch FHD (1920 x 1080), 60 Hz, 250 nits, anti-glare' },
      {
        label: 'Processor',
        value: '13th Gen Intel Core i7-1355U, i5-1334U or i3-1315U, depending on the model',
      },
      { label: 'Memory', value: '16 GB DDR4, 16 GB maximum, one SO-DIMM slot' },
      { label: 'Storage', value: '512 GB or 1 TB M.2 NVMe PCIe 3.0 SSD' },
      { label: 'Graphics', value: 'Intel UHD Graphics; Iris Xe on some i5 and i7 builds' },
      { label: 'Wireless', value: 'Wi-Fi 6 (802.11ax) dual band and Bluetooth 5.2' },
      { label: 'Battery', value: '42 Wh, 3-cell lithium-ion' },
      { label: 'Weight', value: '1.70 kg (3.75 lb)' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'ASUS' },
      { label: 'Model', value: 'Vivobook 15 (X1504VA)' },
      { label: 'Operating system', value: 'Windows 11 Home' },
      { label: 'Colour in the reviewed build', value: 'Cool Silver' },
      { label: 'Camera', value: '720p HD with a privacy shutter' },
      {
        label: 'Keyboard',
        value: 'Chiclet keyboard with 1.4 mm key travel and a precision touchpad',
      },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '15.6 inches, 16:9' },
          { label: 'Resolution', value: 'FHD (1920 x 1080)' },
          { label: 'Panel', value: 'LED backlit, anti-glare, non-touch' },
          { label: 'Refresh rate', value: '60 Hz' },
          { label: 'Brightness', value: '250 nits' },
          { label: 'Colour gamut', value: '45% NTSC' },
          { label: 'Screen-to-body ratio', value: '84%' },
          { label: 'Certification', value: 'TUV Rheinland certified' },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          {
            label: 'Processors ASUS lists',
            value: 'Intel Core i7-1355U, Core i5-1334U and Core i3-1315U',
          },
          { label: 'Graphics', value: 'Intel UHD Graphics' },
          {
            label: 'Iris Xe note from ASUS',
            value: 'Only on Core i5, i7 or i9 models with dual-channel memory',
          },
          { label: 'Memory', value: '16 GB DDR4 installed, 16 GB maximum' },
          { label: 'Memory slot', value: 'One DDR4 SO-DIMM slot' },
          { label: 'Storage', value: '512 GB or 1 TB M.2 NVMe PCIe 3.0 SSD' },
          { label: 'Expansion', value: 'One M.2 2280 PCIe 4.0 x4 slot' },
        ],
      },
      {
        group: 'Ports and connectivity',
        rows: [
          { label: 'USB-A', value: 'Two USB 3.2 Gen 1 (5 Gbps) and one USB 2.0' },
          { label: 'USB-C', value: 'One USB 3.2 Gen 1 (5 Gbps), data only' },
          { label: 'Video out', value: 'One HDMI 1.4' },
          { label: 'Audio', value: 'One 3.5 mm combo jack' },
          { label: 'Power', value: 'One DC-in barrel connector' },
          { label: 'Wi-Fi', value: 'Wi-Fi 6 (802.11ax), dual band, 1x1' },
          { label: 'Bluetooth', value: 'Bluetooth 5.2' },
        ],
      },
      {
        group: 'Audio, camera and keyboard',
        rows: [
          { label: 'Speakers', value: 'Built-in speakers with SonicMaster tuning' },
          { label: 'Microphone', value: 'Built-in array microphone' },
          { label: 'Camera', value: '720p HD camera with a privacy shutter' },
          { label: 'Keyboard', value: 'Chiclet keyboard, 1.4 mm key travel' },
          { label: 'Touchpad', value: 'Precision touchpad' },
        ],
      },
      {
        group: 'Power, size and weight',
        rows: [
          { label: 'Battery', value: '42 Wh, 3S1P, 3-cell lithium-ion' },
          {
            label: 'Adapter',
            value: '45 W, 19 V DC at 2.37 A, 100-240 V input',
          },
          { label: 'Dimensions', value: '35.97 x 23.25 x 1.79 cm' },
          { label: 'Weight', value: '1.70 kg (3.75 lb)' },
          { label: 'Operating system', value: 'Windows 11 Home' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'ASUS lists several X1504VA configurations, so the processor, memory and SSD depend on the exact model that is sold.',
          'The display is rated at 250 nits and 45% NTSC, which is an everyday panel rather than a colour-accurate one.',
          'The USB-C port carries data only on this build; ASUS lists no DisplayPort or charging over USB-C.',
          'ASUS states that whether a power adapter is included varies by country, region and model.',
          'The X1504VA column does not list a backlit keyboard, although other X1504 models do.',
        ],
      },
    ],
  },

  'lenovo-ideacentre-aio-27': {
    slug: 'lenovo-ideacentre-aio-27',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$559.99',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Lenovo IdeaCentre AIO 27',
    status: 'available',
    product: {
      name: 'Lenovo IdeaCentre AIO 27-inch (27IRH9)',
      category: 'Laptops & PCs',
      categorySlug: 'laptops',
      brand: 'Lenovo',
      buyUrl: 'https://amzn.to/4yhHdn7',
      description:
        "Lenovo's 27-inch all-in-one desktop in the Intel 27IRH9 family: a 100 Hz full-HD IPS display, 13th Gen Intel Core processors, DDR5 memory, HARMAN stereo speakers and a 5 MP camera with a privacy shutter.",
      features: [
        '27-inch FHD IPS display at 100 Hz with 99% sRGB coverage',
        '13th Gen Intel Core processors, up to a Core i9-13900H',
        'Up to 32 GB of DDR5 memory in two SO-DIMM slots',
        'Up to 1 TB of M.2 PCIe 4.0 storage',
        'HARMAN stereo speakers at 3 W each, with a dual-microphone array',
        'Wi-Fi 6, Bluetooth 5.2, gigabit Ethernet and HDMI in and out',
      ],
    },
    specSource:
      "Lenovo's Product Specifications Reference (PSREF) document for the IdeaCentre AIO 27IRH9 on psref.lenovo.com, checked in October 2026",
    metaDescription:
      'Lenovo IdeaCentre AIO 27IRH9 spec sheet: a 27-inch FHD IPS display at 100 Hz, 13th Gen Intel Core options, DDR5 memory, HARMAN speakers and Wi-Fi 6.',
    images: [
      '/product-images/lenovo-ideacentre-aio-27-light-silver.webp',
      '/product-images/lenovo-ideacentre-aio-27-light-silver-front.webp',
      '/product-images/lenovo-ideacentre-aio-27-dark-grey.webp',
    ],
    imageAlts: [
      'Lenovo IdeaCentre AIO 27 all-in-one desktop with a silver-grey frame',
      'Lenovo IdeaCentre AIO 27 front view with its wireless keyboard and mouse',
      'Lenovo IdeaCentre AIO 27 all-in-one desktop with a dark grey frame',
    ],
    highlights: [
      { label: 'Display', value: '27-inch FHD IPS' },
      { label: 'Refresh rate', value: '100 Hz' },
      { label: 'Processor', value: '13th Gen Core' },
      { label: 'Memory', value: 'Up to 32 GB DDR5' },
      { label: 'Weight', value: 'From 7.1 kg' },
    ],
    keySpecs: [
      {
        label: 'Display',
        value: '27-inch FHD (1920 x 1080) IPS, 300 nits, 100 Hz, anti-glare',
      },
      {
        label: 'Processor',
        value: '13th Gen Intel Core i3-1315U up to Core i9-13900H, depending on the model',
      },
      { label: 'Memory', value: 'Up to 32 GB DDR5-5200 in two SO-DIMM slots' },
      { label: 'Storage', value: 'One M.2 2280 PCIe 4.0 x4 SSD, up to 1 TB' },
      { label: 'Graphics', value: 'Intel UHD Graphics or Intel Iris Xe, integrated' },
      { label: 'Audio', value: 'Stereo speakers at 3 W each, tuned by HARMAN' },
      { label: 'Camera', value: '5 MP, with a 5 MP IR camera and a shutter latch' },
      { label: 'Weight', value: 'Around 7.1 kg for FHD models' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Lenovo' },
      { label: 'Model family', value: 'IdeaCentre AIO 27IRH9' },
      { label: 'Operating system', value: 'Windows 11 Home or Windows 11 Pro' },
      { label: 'Colours', value: 'Cloud grey and Luna grey, per Lenovo' },
      { label: 'Stand', value: 'Tilt from -5 to +15 degrees' },
      { label: 'Wired network', value: 'Gigabit Ethernet (RJ-45)' },
      { label: 'Touchscreen', value: 'Available on some models, 10-point multi-touch' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '27 inches, 16:9' },
          { label: 'Resolution', value: 'FHD (1920 x 1080); QHD (2560 x 1440) on some models' },
          { label: 'Panel', value: 'IPS, anti-glare' },
          { label: 'Brightness', value: '300 nits on FHD, 350 nits on QHD' },
          { label: 'Refresh rate', value: '100 Hz' },
          { label: 'Colour gamut', value: '99% sRGB' },
          { label: 'Touch', value: '10-point multi-touch on touch models, non-touch otherwise' },
          { label: 'Certifications', value: 'TUV Rheinland Flicker Free and Low Blue Light' },
        ],
      },
      {
        group: 'Performance and memory',
        rows: [
          {
            label: 'Processors Lenovo lists',
            value: 'Core i3-1315U, Core i5-13420H, Core i7-13620H and Core i9-13900H',
          },
          { label: 'Chipset', value: 'Intel SoC platform' },
          { label: 'Memory', value: 'Up to 32 GB DDR5-5200' },
          { label: 'Memory slots', value: 'Two DDR5 SO-DIMM slots, dual-channel capable' },
          { label: 'Storage', value: 'One M.2 2280 SSD on PCIe 4.0 x4, up to 1 TB' },
          { label: 'Graphics', value: 'Integrated Intel UHD Graphics or Iris Xe' },
          { label: 'Monitor support', value: 'Up to two independent displays with one external monitor' },
        ],
      },
      {
        group: 'Audio, camera and input',
        rows: [
          { label: 'Speakers', value: 'Stereo, 3 W each, Audio by HARMAN' },
          { label: 'Audio codec', value: 'Realtek ALC233-CG' },
          { label: 'Microphones', value: 'Dual-microphone array' },
          { label: 'Camera', value: '5 MP, or 5 MP IR, with a camera shutter latch' },
          {
            label: 'Keyboard and mouse',
            value: 'Wired or wireless sets on some models; Lenovo lists configurations without them',
          },
        ],
      },
      {
        group: 'Ports and connectivity',
        rows: [
          { label: 'Rear USB-A', value: 'One at 10 Gbps and two at USB 2.0' },
          { label: 'USB-C', value: 'One at 10 Gbps on the left, data transfer only' },
          { label: 'HDMI in', value: 'One HDMI 1.4' },
          { label: 'HDMI out', value: 'One HDMI 2.1 TMDS' },
          { label: 'Ethernet', value: 'Gigabit RJ-45' },
          { label: 'Audio port', value: 'One 3.5 mm headphone and microphone combo jack' },
          { label: 'Wi-Fi', value: 'Wi-Fi 6 (802.11ax), 2x2' },
          { label: 'Bluetooth', value: 'Bluetooth 5.2' },
        ],
      },
      {
        group: 'Power, size and weight',
        rows: [
          { label: 'Power supply', value: '90 W or 135 W adapter, autosensing' },
          {
            label: 'Dimensions, FHD',
            value: '611.72 x 192 x 473.16 mm (24.08 x 7.55 x 18.62 in)',
          },
          {
            label: 'Dimensions, QHD',
            value: '613.3 x 192.1 x 472.38 mm (24.15 x 7.56 x 18.59 in)',
          },
          { label: 'Weight, FHD', value: 'Around 7.1 kg (15.65 lb)' },
          { label: 'Weight, QHD', value: 'Around 7.51 kg (16.55 lb)' },
          { label: 'Operating system', value: 'Windows 11 Home or Windows 11 Pro' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Lenovo sells 27-inch IdeaCentre AIO desktops in more than one family; this sheet covers the Intel 27IRH9, whose full specifications Lenovo publishes.',
          'The USB-C port is data transfer only, so it cannot drive a monitor or charge the desktop.',
          'The base does not tilt backwards past 15 degrees and there is no height adjustment.',
          'Lenovo lists keyboard and mouse as configuration options, and some models ship without either.',
          'Display resolution and touch depend on the model: 1920 x 1080 or 2560 x 1440, touch or non-touch.',
        ],
      },
    ],
  },

  'xiaomi-redmi-watch-5': {
    slug: 'xiaomi-redmi-watch-5',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$43.49',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'Xiaomi Redmi Watch 5',
    status: 'available',
    product: {
      name: 'Xiaomi Redmi Watch 5',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Xiaomi',
      buyUrl: 'https://amzn.to/4yOFF4P',
      description:
        "Xiaomi's Redmi Watch 5: a 2.07-inch square AMOLED display at 432 x 514, a 550 mAh battery rated at 24 days of typical use, 5ATM water resistance, built-in five-system GNSS and Bluetooth calling.",
      features: [
        '2.07-inch square AMOLED display at 432 x 514, 324 ppi and 1500 nits of peak brightness',
        '550 mAh battery, rated by Xiaomi at up to 24 days of typical use',
        '5ATM water resistance, rated for 18 water sports',
        'Built-in five-system GNSS, so outdoor workouts track without a phone',
        'Bluetooth 5.3 calling with two microphones and wind-noise resistance',
        '150+ sports modes and 200+ watch faces, running Xiaomi HyperOS',
      ],
    },
    specSource:
      "Xiaomi's Redmi Watch 5 overview and specifications pages on mi.com/global, checked in October 2026",
    metaDescription:
      'Redmi Watch 5 spec sheet: the 2.07-inch AMOLED display, the 550 mAh battery Xiaomi rates at 24 days, 5ATM water resistance and built-in five-system GNSS.',
    images: [
      '/product-images/xiaomi-redmi-watch-5-obsidian-black.webp',
      '/product-images/xiaomi-redmi-watch-5-silver-gray.webp',
      '/product-images/xiaomi-redmi-watch-5-lavender-purple.webp',
    ],
    imageAlts: [
      'Xiaomi Redmi Watch 5 in Obsidian Black, on a slate stand beside a plant',
      'Xiaomi Redmi Watch 5 in Silver Gray, angled to show the crown and strap',
      'Xiaomi Redmi Watch 5 in Lavender Purple, three-quarter view of the display',
    ],
    highlights: [
      { label: 'Display', value: '2.07-inch AMOLED' },
      { label: 'Brightness', value: '1500 nits' },
      { label: 'Battery', value: '550 mAh' },
      { label: 'Battery life', value: '24 days typical' },
      { label: 'Water resistance', value: '5ATM' },
    ],
    keySpecs: [
      {
        label: 'Display',
        value: '2.07-inch square AMOLED, 432 x 514, 324 ppi, 60 Hz, 1500 nits HBM',
      },
      { label: 'Battery', value: '550 mAh, 24 days of typical use per Xiaomi' },
      { label: 'Water resistance', value: '5ATM, rated for 18 water sports' },
      {
        label: 'Positioning',
        value: 'Built-in GNSS: GPS, Galileo, GLONASS, BeiDou and QZSS',
      },
      { label: 'Calling', value: 'Bluetooth 5.3, speaker and 2 microphones' },
      { label: 'Case', value: 'Aluminium alloy frame, 47.5 x 41.1 x 11.3 mm' },
      { label: 'Weight', value: '33.5 g without the strap' },
      { label: 'Storage', value: '164 MB available for local use' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Xiaomi' },
      { label: 'Model', value: 'Redmi Watch 5' },
      { label: 'Operating system', value: 'Xiaomi HyperOS' },
      {
        label: 'Compatibility',
        value: 'Phones on Android 8.0 and above, or iOS 12.0 and above',
      },
      { label: 'Strap', value: 'TPU, 135-205 mm, with a quick-release fitting' },
      { label: 'Crown', value: 'Stainless-steel rotating crown' },
      {
        label: 'In the box',
        value: 'Watch, magnetic charging cable and user manual including the warranty notice',
      },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Size', value: '2.07 inches, square' },
          { label: 'Panel', value: 'AMOLED' },
          { label: 'Resolution', value: '432 x 514 pixels' },
          { label: 'Pixel density', value: '324 ppi' },
          { label: 'Refresh rate', value: '60 Hz' },
          { label: 'Brightness', value: '1500 nits HBM' },
          { label: 'Screen-to-body ratio', value: '82%' },
          { label: 'Glass', value: '2.5D curved' },
        ],
      },
      {
        group: 'Design and build',
        rows: [
          { label: 'Dimensions', value: '47.5 x 41.1 x 11.3 mm, excluding the strap and protrusions' },
          { label: 'Weight', value: '33.5 g approx., without the in-box strap' },
          { label: 'Frame', value: 'Aluminium alloy middle frame' },
          { label: 'Crown', value: 'Stainless steel, sandblasted and diamond-cut' },
          { label: 'Strap', value: 'TPU, 135-205 mm approx.' },
          { label: 'Strap colours', value: 'Obsidian Black, Silver Gray and Lavender Purple' },
          { label: 'Water resistance', value: '5ATM' },
        ],
      },
      {
        group: 'Health and sensors',
        rows: [
          { label: 'Heart rate', value: 'Heart rate sensor with a blood oxygen sensor' },
          { label: 'Motion', value: 'Accelerometer and gyroscope' },
          { label: 'Light', value: 'Ambient light sensor' },
          { label: 'Compass', value: 'Electronic compass' },
          { label: 'Tracking Xiaomi lists', value: 'All-day heart rate, blood oxygen, sleep and stress monitoring' },
          { label: 'Vitality score', value: 'Included, as one of the health readings' },
        ],
      },
      {
        group: 'Positioning and training',
        rows: [
          {
            label: 'Satellite systems',
            value: 'GPS, Galileo, GLONASS, BeiDou and QZSS',
          },
          { label: 'Sports modes', value: '150+ per Xiaomi' },
          { label: 'Water sports', value: '18, under the 5ATM rating' },
          { label: 'Running courses', value: '10 on-wrist courses' },
          { label: 'Breathing exercises', value: 'Relax, Concentrate, Take a nap and Sleep soundly' },
        ],
      },
      {
        group: 'Battery, memory and connectivity',
        rows: [
          { label: 'Capacity', value: '550 mAh' },
          { label: 'Battery life', value: '24 days in typical usage mode, per Xiaomi' },
          { label: 'Charging', value: 'Magnetic charging cable, supplied in the box' },
          { label: 'Bluetooth', value: 'Bluetooth 5.3' },
          { label: 'Calling', value: 'Bluetooth calling through the paired phone' },
          { label: 'Microphones', value: '2, with wind-noise resistance' },
          { label: 'Speaker', value: 'Built in' },
          { label: 'Local storage', value: '164 MB available' },
          { label: 'Operating system', value: 'Xiaomi HyperOS' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The specification page lists a single 24-day figure for typical usage and no separate heavy-use figure for this model.',
          'Xiaomi states that the watch must stay connected to the phone over Bluetooth and that voice calls from third-party apps are not supported.',
          'Xiaomi does not publish a charging time for this model on its specification page.',
          'No Wi-Fi or cellular connection is listed, so the watch depends on the paired phone for anything online.',
          'Xiaomi states the product and its features are not designed for medical purposes.',
        ],
      },
    ],
  },

  'anker-soundcore-r50i': {
    slug: 'anker-soundcore-r50i',
    displayName: 'Anker Soundcore R50i',
    status: 'available',
    product: {
      name: 'Anker Soundcore R50i',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Anker',
      buyUrl: 'https://amzn.to/47TXP9y',
      description:
        "Anker's soundcore R50i true-wireless earbuds: 10 mm drivers, Bluetooth 5.3, IPX5 water resistance, two microphones for calls, and 10 hours of playback per charge with a case that takes it to 30.",
      features: [
        '10 mm drivers with soundcore bass tuning',
        '10 hours of playback per charge, 30 hours with the charging case',
        'A 10-minute charge gives 2 hours of playback',
        'Bluetooth 5.3, with a single-earbud mode',
        'IPX5 water resistance',
        'Two microphones with an AI algorithm for calls, and 22 EQ presets in the app',
      ],
    },
    specSource:
      "Anker's soundcore P20i product page on soundcore.com, plus the official P20i / R50i / P25i (A3949) user guide on service.soundcore.com, checked in October 2026",
    metaDescription:
      'Soundcore R50i spec sheet: 10 mm drivers, Bluetooth 5.3, IPX5 water resistance, 10 hours per charge, 30 hours with the case and 22 EQ presets.',
    images: [
      '/product-images/soundcore-r50i-black.webp',
      '/product-images/soundcore-r50i-navy-blue.webp',
      '/product-images/soundcore-r50i-white.webp',
    ],
    imageAlts: [
      'Anker Soundcore R50i earbuds above their black charging case, with the lanyard',
      'Anker Soundcore R50i earbuds and navy blue charging case on a stone surface',
      'Anker Soundcore R50i earbuds and white charging case, with the lanyard coiled',
    ],
    highlights: [
      { label: 'Drivers', value: '10 mm' },
      { label: 'Playtime', value: '10 h, 30 h with case' },
      { label: 'Bluetooth', value: '5.3' },
      { label: 'Water resistance', value: 'IPX5' },
      { label: 'Microphones', value: '2, AI calls' },
    ],
    keySpecs: [
      { label: 'Drivers', value: '10 mm dynamic, one per earbud' },
      { label: 'Playtime', value: '10 hours per charge, 30 hours with the case' },
      { label: 'Fast charge', value: '10 minutes for 2 hours of playback' },
      { label: 'Bluetooth', value: 'Bluetooth 5.3' },
      { label: 'Water resistance', value: 'IPX5' },
      { label: 'Microphones', value: '2, with an AI algorithm for calls' },
      { label: 'App', value: '22 EQ presets, tap-control remapping and Find My Earbuds' },
      { label: 'Design', value: 'In-ear, with a lanyard on the charging case' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Anker' },
      { label: 'Series', value: 'soundcore' },
      { label: 'Model', value: 'R50i (A3949), also sold as the soundcore P20i' },
      { label: 'Type', value: 'True wireless in-ear earbuds' },
      { label: 'Noise cancellation', value: 'None listed for this model; the R50i NC is a separate product' },
      { label: 'Colours in the gallery', value: 'Black, navy blue and white' },
      {
        label: 'Case',
        value: 'Charging case with a lanyard attached',
      },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Drivers', value: '10 mm, one per earbud' },
          { label: 'Tuning', value: 'soundcore bass tuning, with BassUp among the presets' },
          { label: 'EQ', value: '22 preset equalisers in the soundcore app' },
          { label: 'Gaming mode', value: 'Available through the app, to lower in-game audio delay' },
          { label: 'Single earbud mode', value: 'Yes, for one-ear listening or extra playtime' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Playtime, earbuds', value: '10 hours on a single charge' },
          { label: 'Playtime, with case', value: '30 hours total' },
          { label: 'Fast charge', value: '10 minutes for 2 hours of playback' },
        ],
      },
      {
        group: 'Calls and connectivity',
        rows: [
          { label: 'Bluetooth', value: 'Bluetooth 5.3' },
          { label: 'Microphones', value: '2 built-in, with an AI algorithm for voice pickup' },
          { label: 'Controls', value: 'Tap controls, remappable in the soundcore app' },
        ],
      },
      {
        group: 'Build',
        rows: [
          { label: 'Water resistance', value: 'IPX5' },
          { label: 'Form', value: 'In-ear, with silicone tips' },
          { label: 'Case', value: 'Charging case with an attached lanyard' },
          { label: 'Colours', value: 'Black, navy blue and white' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'soundcore lists no active noise cancellation for the R50i; that feature belongs to the separate R50i NC.',
          'The 30-hour figure includes the charging case; a single charge is rated at 10 hours.',
          'The IPX5 rating covers water jets, and soundcore publishes no dust rating for these earbuds.',
          'soundcore does not publish driver impedance, frequency response or codec support on the product page reviewed.',
          'The earbuds are not rated for swimming, and no in-box list is published on the product page reviewed.',
        ],
      },
    ],
  },

  // ── Batch 4: linked entries ───────────────────────────────────────────────
  // These four slugs already exist in src/data/products.ts, so they carry no
  // `product` block: the record supplies the name, category, price, rating and
  // buy link, and only the spec sheet is added here. Nothing in the catalog was
  // edited for them.
  'samsung-galaxy-z-fold7-256gb': {
    slug: 'samsung-galaxy-z-fold7-256gb',
    // Priced per storage variant: no single headline amount, one row each.
    priceBox: {
      label: 'Prices by storage',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
      rows: [
        { label: '256GB', amount: '$1,999.99' },
        { label: '512GB', amount: '$2,199.99' },
        { label: '1TB', amount: '$2,499.99' },
      ],
    },
    displayName: 'Samsung Galaxy Z Fold7',
    status: 'available',
    // Everything below is stated on Samsung's own Galaxy Z Fold7 pages. The
    // pages reviewed publish no display resolution, no charging wattage and no
    // Wi-Fi, Bluetooth, NFC or UWB detail, so none of those appears here.
    specSource:
      "Samsung's Galaxy Z Fold7 product page and Galaxy Z Fold7 comparison page on samsung.com (US), both checked in October 2026",
    metaDescription:
      'Galaxy Z Fold7 spec sheet: an 8.0-inch 120 Hz main screen, a 6.5-inch cover display, a 200 MP camera, Snapdragon 8 Elite and a 4,400 mAh battery.',
    highlights: [
      { label: 'Main screen', value: '8.0 inches' },
      { label: 'Cover screen', value: '6.5 inches' },
      { label: 'Rear camera', value: '200 MP wide' },
      { label: 'Processor', value: 'Snapdragon 8 Elite' },
      { label: 'Weight', value: '215 g' },
    ],
    keySpecs: [
      { label: 'Main display', value: '8.0-inch Dynamic AMOLED 2X, 1–120 Hz, up to 2,600 nits' },
      { label: 'Cover display', value: '6.5-inch Dynamic AMOLED 2X, 21:9, 1–120 Hz, up to 2,600 nits' },
      { label: 'Processor', value: 'Snapdragon 8 Elite, customized for Galaxy' },
      { label: 'Memory', value: '12 GB or 16 GB' },
      { label: 'Storage', value: '256 GB, 512 GB or 1 TB' },
      { label: 'Rear cameras', value: '200 MP wide, 12 MP ultra wide, 10 MP telephoto (3x optical)' },
      { label: 'Battery', value: '4,400 mAh typical (4,272 mAh rated)' },
      { label: 'Weight', value: '215 g' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Samsung' },
      { label: 'Series', value: 'Galaxy Z Fold' },
      { label: 'Form', value: 'Book-style foldable, one main screen and one cover screen' },
      { label: 'Software', value: 'One UI 8, with Galaxy AI' },
      { label: 'Durability', value: 'IP48 water and dust resistance' },
      { label: 'S Pen', value: 'Not supported' },
      { label: 'Colours', value: 'Blue Shadow, Silver Shadow, Jetblack, plus Mint on Samsung.com' },
    ],
    specs: [
      {
        group: 'Display',
        rows: [
          { label: 'Main screen', value: '8.0 inches, measured diagonally' },
          { label: 'Cover screen', value: '6.5 inches, measured diagonally, 21:9 aspect ratio' },
          { label: 'Panel', value: 'Dynamic AMOLED 2X on both screens' },
          { label: 'Refresh rate', value: '1–120 Hz Adaptive Refresh Rate on both screens' },
          { label: 'Brightness', value: 'Up to 2,600 nits maximum' },
        ],
      },
      {
        group: 'Performance and storage',
        rows: [
          { label: 'Processor', value: 'Snapdragon 8 Elite for Galaxy' },
          { label: 'Samsung performance claim', value: '38% faster processing, 26% smoother graphics and 41% quicker AI than Galaxy Z Fold6, according to Samsung' },
          { label: 'Memory', value: '12 GB or 16 GB' },
          { label: 'Storage', value: '256 GB, 512 GB or 1 TB' },
          { label: 'Storage note', value: 'Samsung states memory and storage options may vary by country or carrier' },
        ],
      },
      {
        group: 'Cameras',
        rows: [
          { label: 'Wide', value: '200 MP, with 2x Optical Quality Zoom' },
          { label: 'Ultra wide', value: '12 MP' },
          { label: 'Telephoto', value: '10 MP, 3x optical zoom' },
          { label: 'Cover screen camera', value: '10 MP' },
          { label: 'Main screen camera', value: '10 MP, 100-degree field of view' },
        ],
      },
      {
        group: 'Battery and build',
        rows: [
          { label: 'Battery capacity', value: '4,400 mAh typical; 4,272 mAh rated' },
          { label: 'Samsung playback claim', value: 'Up to 24 hours of video playback' },
          { label: 'Thickness, folded', value: '8.9 mm' },
          { label: 'Thickness, unfolded', value: '4.2 mm' },
          { label: 'Weight', value: '215 g' },
          { label: 'Frame', value: 'Advanced Armor Aluminum, with the Armor FlexHinge' },
          { label: 'Glass', value: 'Corning Gorilla Glass Ceramic 2 on the front, Gorilla Glass Victus 2 on the rear' },
          { label: 'Water and dust resistance', value: 'IP48' },
        ],
      },
      {
        group: 'Software',
        rows: [
          { label: 'Interface', value: 'One UI 8' },
          { label: 'Galaxy AI', value: 'Photo Assist, Audio Eraser, Now Brief and Gemini Live screen sharing' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Samsung does not publish a display resolution for either screen on the product and comparison pages reviewed, so no pixel figure is given here.',
          'Samsung does not state a charging wattage for this model on those pages.',
          'Galaxy Z Fold7 does not support the S Pen, Samsung states.',
          'The pages reviewed list no Wi-Fi, Bluetooth, NFC or UWB specification.',
          'Samsung notes that memory and storage options, and colour availability, may vary by country or carrier.',
        ],
      },
    ],
  },

  'playstation-5-disc-console-slim': {
    slug: 'playstation-5-disc-console-slim',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$649.00',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'PlayStation 5 Slim',
    status: 'available',
    // Sony's slim-console specification list, published with the new model. The
    // list covers the disc-drive console; the Digital Edition figures differ and
    // are noted only where Sony gives them. Sony publishes no Bluetooth version
    // or power-consumption figure for either model.
    specSource:
      "Sony Interactive Entertainment's PlayStation.Blog announcement of the slimmer PS5 (10 October 2023), which carries the console's published specification list, checked in October 2026",
    metaTitle: 'PS5 Slim Specs & Buying Guide: Disc, SSD & 4K 120Hz',
    metaDescription:
      'PS5 Slim spec sheet: a 1 TB SSD, 16 GB of GDDR6 memory, a 4K 120 Hz HDMI 2.1 output, an Ultra HD Blu-ray disc drive and a 358 mm-wide chassis.',
    images: [
      '/product-images/playstation-5-slim-console-dualsense-front.webp',
      '/product-images/playstation-5-slim-console-vertical-blue.webp',
    ],
    imageAlts: [
      'PlayStation 5 Slim disc console beside a DualSense controller, with the vertical stand note',
      'PlayStation 5 Slim disc console and a DualSense controller on a plain grey background',
      'PlayStation 5 Slim disc console seen at an angle against a blue background',
    ],
    highlights: [
      { label: 'Storage', value: '1 TB SSD' },
      { label: 'Memory', value: '16 GB GDDR6' },
      { label: 'Graphics', value: '10.3 TFLOPS' },
      { label: 'Video out', value: '4K 120 Hz' },
      { label: 'Weight', value: '3.2 kg' },
    ],
    keySpecs: [
      { label: 'CPU', value: 'AMD Ryzen Zen 2, 8 cores / 16 threads, up to 3.5 GHz' },
      { label: 'GPU', value: 'AMD Radeon RDNA 2, up to 2.23 GHz, 10.3 TFLOPS' },
      { label: 'Memory', value: '16 GB GDDR6 at 448 GB/s' },
      { label: 'Storage', value: '1 TB SSD, 5.5 GB/s raw read' },
      { label: 'Disc drive', value: 'Ultra HD Blu-ray, up to 100 GB per disc; BD and DVD' },
      { label: 'Video output', value: '4K 120 Hz, 8K and VRR over HDMI 2.1' },
      { label: 'Dimensions', value: 'Approx. 358 x 96 x 216 mm (W x H x D)' },
      { label: 'Weight', value: 'Approx. 3.2 kg' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Sony' },
      { label: 'Family', value: 'PlayStation 5' },
      { label: 'Model type', value: 'Slim console with a disc drive' },
      { label: 'Audio', value: 'Tempest 3D AudioTech' },
      { label: 'Networking', value: 'Ethernet (10/100/1000) and IEEE 802.11 a/b/g/n/ac/ax Wi-Fi' },
      { label: 'Stand', value: 'Sony sells the vertical stand separately' },
      { label: 'Digital Edition difference', value: 'Approx. 358 x 80 x 216 mm and 2.6 kg, with no disc drive' },
    ],
    specs: [
      {
        group: 'Processing',
        rows: [
          { label: 'CPU', value: 'x86-64 AMD Ryzen Zen 2, 8 cores / 16 threads, variable frequency up to 3.5 GHz' },
          { label: 'GPU', value: 'AMD Radeon RDNA 2-based engine with ray-tracing acceleration, up to 2.23 GHz' },
          { label: 'GPU compute', value: '10.3 TFLOPS' },
          { label: 'System memory', value: '16 GB GDDR6, 448 GB/s bandwidth' },
        ],
      },
      {
        group: 'Storage and media',
        rows: [
          { label: 'Internal storage', value: '1 TB SSD' },
          { label: 'SSD read bandwidth', value: '5.5 GB/s raw' },
          { label: 'Disc drive', value: 'Disc Drive port equipped with a disc drive' },
          { label: 'Disc formats', value: 'Ultra HD Blu-ray up to 100 GB per disc, plus BD and DVD' },
        ],
      },
      {
        group: 'Video and audio',
        rows: [
          { label: 'Video out', value: '4K 120 Hz TVs, 8K TVs and VRR, specified by HDMI 2.1' },
          { label: 'Audio', value: 'Tempest 3D AudioTech' },
        ],
      },
      {
        group: 'Ports and networking',
        rows: [
          { label: 'Front ports', value: 'USB-C SuperSpeed 10 Gbps and USB-C Hi-Speed' },
          { label: 'Rear ports', value: 'Two USB-A SuperSpeed 10 Gbps' },
          { label: 'Ethernet', value: '10BASE-T, 100BASE-TX, 1000BASE-T' },
          { label: 'Wi-Fi', value: 'IEEE 802.11 a/b/g/n/ac/ax' },
        ],
      },
      {
        group: 'Size, weight and power',
        rows: [
          { label: 'Dimensions', value: 'Approx. 358 x 96 x 216 mm (width x height x depth), excluding projecting parts' },
          { label: 'Weight', value: 'Approx. 3.2 kg' },
          { label: 'Colour panels', value: 'Four separate cover panels, glossy on top and matte below' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Sony publishes no Bluetooth version and no power-consumption figure in the specification list reviewed.',
          'Sony\u2019s console specification and its later USB ports guide describe different front-port layouts, and Sony says the design varies by model, so check the exact revision being sold.',
          'The vertical stand is sold separately; Sony\u2019s own product image carries that note.',
          'The disc drive is what separates this model from the Digital Edition, which Sony lists at 80 mm tall and 2.6 kg.',
        ],
      },
    ],
  },

  'ugreen-usb-c-hub-5-in-1': {
    slug: 'ugreen-usb-c-hub-5-in-1',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$13.29',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'UGREEN USB-C Hub 5-in-1',
    status: 'available',
    // UGREEN's Revodok 105 page (SKU 15495). The port speeds below are quoted
    // from UGREEN's own port list, which is more specific than the catalog
    // record's short description and does not contradict it.
    specSource:
      "UGREEN's Revodok 105 5-in-1 USB-C Hub product pages for SKU 15495 on ugreen.com and us.ugreen.com, checked in October 2026",
    metaDescription:
      'UGREEN 5-in-1 hub spec sheet: 4K 30 Hz HDMI, 100 W USB-C power delivery, one 5 Gbps USB-A port, two USB 2.0 ports and a 20 cm built-in cable.',
    images: ['/product-images/ugreen-usb-c-hub-5-in-1-front-ports.webp'],
    imageAlts: [
      'UGREEN USB-C hub with its cable and a group of connected adapters',
      'UGREEN 5-in-1 USB-C hub showing its HDMI, USB-C and USB-A ports',
    ],
    highlights: [
      { label: 'Ports', value: '5' },
      { label: 'HDMI', value: '4K at 30 Hz' },
      { label: 'Power delivery', value: 'Up to 100 W' },
      { label: 'USB-A', value: '1 at 5 Gbps, 2 at 480 Mbps' },
      { label: 'Weight', value: '58 g' },
    ],
    keySpecs: [
      { label: 'HDMI', value: 'Up to 4K at 30 Hz' },
      { label: 'USB-C PD', value: 'Up to 100 W, with 95 W passed through to the laptop' },
      { label: 'USB-A 3.0', value: 'One port at up to 5 Gbps, data only' },
      { label: 'USB-A 2.0', value: 'Two ports at up to 480 Mbps, data only' },
      { label: 'Housing', value: 'Aluminium, CNC machined' },
      { label: 'Cable', value: 'Built-in USB-C cable, 20 cm' },
      { label: 'Weight', value: '58 g' },
      { label: 'Systems', value: 'Windows, macOS and Linux' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'UGREEN' },
      { label: 'Model', value: 'Revodok 105, SKU 15495' },
      { label: 'Type', value: 'USB-C hub with a built-in cable' },
      { label: 'Colour', value: 'Silver' },
      { label: 'Connection', value: 'Plug and play, no driver listed' },
      { label: 'Host requirement', value: 'The host USB-C port must support video output for HDMI' },
    ],
    specs: [
      {
        group: 'Ports',
        rows: [
          { label: 'HDMI', value: 'One, up to 4K at 30 Hz' },
          { label: 'USB-C PD', value: 'One, up to 100 W input' },
          { label: 'USB-A 3.0', value: 'One, up to 5 Gbps' },
          { label: 'USB-A 2.0', value: 'Two, up to 480 Mbps' },
        ],
      },
      {
        group: 'Power',
        rows: [
          { label: 'Power delivery', value: 'Up to 100 W into the hub' },
          { label: 'Pass-through to host', value: 'Up to 95 W; UGREEN reserves 5 W for the other ports' },
          { label: 'Charging over the USB-A ports', value: 'Not recommended by UGREEN' },
        ],
      },
      {
        group: 'Display',
        rows: [
          { label: 'Maximum resolution', value: '4K at 30 Hz through HDMI' },
          { label: 'Host requirement', value: 'The USB-C port on the host device must support video output' },
          { label: 'HDMI version', value: 'Not stated by UGREEN' },
        ],
      },
      {
        group: 'Build',
        rows: [
          { label: 'Housing', value: 'Aluminium with CNC machining' },
          { label: 'Built-in cable', value: '20 cm' },
          { label: 'Weight', value: '58 g' },
          { label: 'Colour', value: 'Silver' },
        ],
      },
      {
        group: 'Compatibility',
        rows: [
          { label: 'Operating systems', value: 'Windows, macOS, Linux' },
          { label: 'Devices UGREEN lists', value: 'MacBook Pro and Air, iMac, iPad Pro, Chromebook, Surface, XPS, ThinkPad, iPhone 15 and 16, Galaxy S24 and S25 Ultra, Pixel 8' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'The HDMI output is capped at 30 Hz, so it is not a high-refresh display connection.',
          'UGREEN does not state which HDMI version the port uses.',
          'There is no Ethernet, card reader or audio jack on this hub.',
          'The USB-A ports are for data only, and UGREEN advises against charging through them.',
          'UGREEN does not publish the hub\u2019s dimensions on the product pages reviewed.',
        ],
      },
    ],
  },

  'nintendo-switch-2-console': {
    slug: 'nintendo-switch-2-console',
    displayName: 'Nintendo Switch 2',
    status: 'available',
    // INFORMATIONAL (memory.md rule 4e): this store does not stock the console,
    // has no catalog record for it and sits on no verified price, so the page
    // renders a spec sheet and a guide with no purchase panel at all — no store
    // button, no price note, no affiliate disclosure. The owner's supplied
    // Amazon short link was verified before use on 2026-10-27 and resolved to a
    // third-party Switch 2 controller rather than the console, so no buy button
    // ships on this page until a console or bundle listing is confirmed.
    //
    // OWNER-SUPPLIED AMAZON LINK — kept here, not rendered, so the button can
    // come back if the prices are ever removed again:
    //   https://link.amazon/B0cHhUMjE
    // Re-verify it before reinstating: on 2026-10-27 it landed on a third-party
    // "Switch 2 controller" result, not on the console or on a bundle.
    informational: true,
    // The page's ONE price surface, priced PER MODEL (2026-10-28): selecting a
    // chip in "Choose variant" swaps the figure in the box and highlights that
    // model's row in the table underneath. Every amount is the US suggested
    // retail price Nintendo's own store lists for that product, read on
    // 2026-10-28 from the store pages' own product data — no retailer, resale or
    // Amazon figure appears here. The console and its accessories are identical
    // in every option, so what the difference buys is the bundled game or the
    // themed shell, never different hardware.
    priceBox: {
      label: 'Nintendo Switch 2 prices by model',
      asOf: '2026-10-28',
      source: 'Nintendo US store, read October 28, 2026',
      note: 'US suggested retail prices, before tax and shipping. Nintendo sets them and retailers may price differently. The console and the accessories in the box are the same in every option.',
      modelPrices: {
        'Nintendo Switch 2': {
          label: 'Nintendo Switch 2 system, system only',
          amount: '$499.99',
          asOf: '2026-10-28',
          source: 'Nintendo US store, read October 28, 2026',
          note: 'Console, Joy-Con 2 pair, grip, two straps, dock, AC adapter, USB-C cable and HDMI cable. No game.',
        },
        'Switch 2 + Mario Kart World Bundle': {
          label: 'Switch 2 + Mario Kart World Bundle',
          amount: '$549.99',
          asOf: '2026-10-28',
          source: 'Nintendo US store, read October 28, 2026',
          note: 'Adds a full Mario Kart World download and a code for three months of Nintendo Switch Online.',
        },
        'Switch 2: Choose Your Game Bundle': {
          // The label is the owner's wording: Nintendo announced this bundle at
          // its May 12, 2026 press-release price before the console price moved,
          // and called it a limited-time offer. Nintendo's store still showed
          // the same $499.99 on October 28, 2026, so the figure did not change.
          label: 'Launch price (Nintendo press release, May 12, 2026), limited-time bundle',
          amount: '$499.99',
          asOf: '2026-10-28',
          source: 'Nintendo US store, read October 28, 2026',
          note: 'Launch price from Nintendo’s May 12, 2026 press release, still $499.99 on the store on October 28, 2026; limited-time bundle while supplies last.',
        },
        'Switch 2 + Nintendo Switch Sports Resort Bundle': {
          label: 'Switch 2 + Nintendo Switch Sports Resort Bundle',
          amount: '$529.99',
          asOf: '2026-10-28',
          source: 'Nintendo US store, read October 28, 2026',
          note: 'Adds a Nintendo Switch Sports Resort download and a code for three months of Nintendo Switch Online.',
        },
        'Switch 2 – Zelda 40th Anniversary Edition': {
          label: 'Switch 2 – The Legend of Zelda – 40th Anniversary Edition',
          amount: '$519.99',
          asOf: '2026-10-28',
          source: 'Nintendo US store, read October 28, 2026',
          note: 'Limited edition: themed dock and Joy-Con 2, with no game included. Check Nintendo’s store listing for availability.',
        },
      },
    },
    product: {
      name: 'Nintendo Switch 2',
      category: 'Gaming Gear',
      categorySlug: 'gaming',
      brand: 'Nintendo',
      // The page's own content date: a standalone entry has no catalog record to
      // carry `addedAt`, and the sitemap reads it from here for its `lastmod`.
      // Bumped to 2026-10-28 when the per-model price box was added.
      addedAt: '2026-10-28',
      description:
        'Nintendo’s current console: a 7.9-inch 1080p LCD handheld that drops into an included dock for up to 4K output on a TV, with 256 GB of internal storage, magnetically attached Joy-Con 2 controllers and GameChat on the C button. It released on June 5, 2025 and is sold as a system on its own, as system-and-game bundles and as a themed 40th Anniversary Edition, all with the same hardware.',
      features: [
        '7.9-inch wide color gamut LCD at 1920 × 1080, with HDR10 and VRR up to 120 Hz',
        'Docks for TV output up to 3840 × 2160 (4K) at 60 fps, with a LAN port and two USB ports',
        'Joy-Con 2 controllers attach magnetically and work as mice in compatible games',
        '256 GB of internal UFS storage, expandable with microSD Express cards up to 2 TB',
        'GameChat from the C button, with audio for up to 12 people and video for up to four',
        'The game card slot takes both Nintendo Switch 2 and Nintendo Switch game cards',
      ],
      altText:
        'Nintendo Switch 2 console in its dock with Joy-Con 2 controllers attached, render',
    },
    // The gallery note under the hero image. It lives on the entry rather than
    // in the component so a second informational page cannot inherit Apple’s
    // announcement date by accident.
    illustrationNote:
      'The images above are illustrations of the Nintendo Switch 2 system, not photographs of a retail unit.',
    metaTitle: 'Nintendo Switch 2 Specs, Bundles & Buying Guide',
    metaDescription:
      'Nintendo Switch 2 spec sheet: 7.9-inch 120 Hz screen, 256 GB storage, Joy-Con 2, dock and what each bundle includes, checked against Nintendo’s pages.',
    // Position-matched to `images` below and written while looking at each file.
    // They are illustrations rather than Nintendo photographs, so the wording
    // says “render” and names only what each picture shows.
    imageAlts: [
      'Nintendo Switch 2 in its dock with Joy-Con 2 controllers attached, render',
      'Nintendo Switch 2 retail box showing the console, the dock and its controllers, render',
      'Nintendo Switch 2 in tabletop mode on its kickstand, both Joy-Con 2 detached, render',
      'Nintendo Switch 2 box, dock, Joy-Con 2 grip and cables laid out below a TV, render',
    ],
    images: [
      '/product-images/nintendo-switch-2-docked-console.webp',
      '/product-images/nintendo-switch-2-retail-box.webp',
      '/product-images/nintendo-switch-2-tabletop-mode.webp',
      '/product-images/nintendo-switch-2-box-contents.webp',
    ],
    highlights: [
      { label: 'Screen', value: '7.9-inch 1080p LCD' },
      { label: 'TV output', value: 'Up to 4K at 60 fps' },
      { label: 'Storage', value: '256 GB (UFS)' },
      { label: 'Battery', value: '2 – 6.5 hours' },
      { label: 'Controllers', value: 'Joy-Con 2' },
      { label: 'Released', value: 'June 5, 2025' },
    ],
    // The chips describe the current systems and bundles Nintendo lists, and they
    // are informational only: this entry carries no variantImages map, so
    // selecting one leaves the gallery exactly as it is.
    variants: [
      {
        label: 'Model',
        // One caption for the whole dimension, because every option is the same
        // console: the choice is the game download or the design, not hardware.
        note: 'Same console and the same accessories in every option. The bundles differ by the game download they include, and the 40th Anniversary Edition is a themed system with no game.',
        options: [
          {
            label: 'Nintendo Switch 2',
            note: 'System only: the console and the standard accessory list',
          },
          {
            label: 'Switch 2 + Mario Kart World Bundle',
            note: 'Adds a full Mario Kart World download and a code for three months of Nintendo Switch Online',
          },
          {
            label: 'Switch 2: Choose Your Game Bundle',
            note: 'Adds a “Choose One” download code insert, redeemed for one game from Nintendo’s list',
          },
          {
            label: 'Switch 2 + Nintendo Switch Sports Resort Bundle',
            note: 'Adds a Nintendo Switch Sports Resort download and a code for three months of Nintendo Switch Online',
          },
          {
            label: 'Switch 2 – Zelda 40th Anniversary Edition',
            note: 'Themed black and gold dock with green and gold Joy-Con 2; Nintendo states no game is included',
          },
        ],
      },
    ],
    // Nintendo's own pages only. Every row below was read on one of them on
    // October 27, 2026; nothing is carried over from reporting or from memory.
    specSource:
      "Nintendo's Switch 2 technical-specifications, product and features pages, the Nintendo Store listings for the system and for the Mario Kart World, Choose Your Game, Nintendo Switch Sports Resort and Legend of Zelda 40th Anniversary Edition releases, Nintendo's Switch 2 FAQ, and Nintendo Support articles on the differences between Switch 2 and Switch and on the console diagram — all read on nintendo.com and en-americas-support.nintendo.com on October 27, 2026",
    keySpecs: [
      { label: 'Screen', value: '7.9-inch wide color gamut LCD, 1920 × 1080, capacitive touch' },
      { label: 'HDR and VRR', value: 'HDR10 support, VRR up to 120 Hz' },
      { label: 'TV output', value: 'Up to 3840 × 2160 (4K) at 60 fps through the included dock' },
      { label: 'Storage', value: '256 GB (UFS), part of it reserved for system use' },
      { label: 'Expansion', value: 'microSD Express cards only, up to 2 TB' },
      { label: 'Wireless', value: 'Wi-Fi 6 and Bluetooth, plus a wired LAN port on the dock' },
      { label: 'Battery', value: '5220 mAh, approximately 2 – 6.5 hours of play' },
      { label: 'Charging', value: 'About 3 hours in sleep mode; USB-C connectors on the bottom and the top' },
      { label: 'Game media', value: 'Reads both Nintendo Switch 2 and Nintendo Switch game cards' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Nintendo' },
      { label: 'Model', value: 'Nintendo Switch 2' },
      { label: 'Release date', value: 'June 5, 2025, according to the Nintendo Store listing' },
      {
        label: 'In the box',
        value:
          'Console, Joy-Con 2 (L) in Light Blue, Joy-Con 2 (R) in Light Red, Joy-Con 2 Grip, two Joy-Con 2 Straps, the dock, the AC adapter, a USB-C charging cable and an Ultra High Speed HDMI cable',
      },
      {
        label: 'Joy-Con 2 pairs Nintendo sells separately',
        value: 'Light Blue and Light Red, Light Purple and Light Green, Blue and Light Yellow',
      },
      {
        label: 'Memory cards',
        value: 'Nintendo recommends officially licensed microSD Express cards',
      },
    ],
    specs: [
      {
        group: 'Console',
        rows: [
          {
            label: 'Size, with Joy-Con 2 attached',
            value: 'Approximately 4.5 in tall × 10.7 in wide × 0.55 in thick (about 11.43 × 27.18 × 1.40 cm)',
          },
          {
            label: 'Maximum thickness',
            value: '1.2 in from the tip of the control sticks to the protruding parts of the ZL/ZR buttons',
          },
          {
            label: 'Weight',
            value:
              'Approximately 0.88 lb (about 399 g) on its own, or approximately 1.18 lb (about 535 g) with Joy-Con 2 attached',
          },
          { label: 'Screen', value: '7.9-inch wide color gamut LCD with capacitive touch' },
          { label: 'Screen resolution', value: '1920 × 1080' },
          { label: 'HDR', value: 'HDR10 support' },
          { label: 'Variable refresh rate', value: 'VRR up to 120 Hz' },
          {
            label: 'CPU/GPU',
            value:
              '“Custom processor made by NVIDIA.” Nintendo publishes no clock speeds, core counts or memory capacity.',
          },
          { label: 'Internal storage', value: '256 GB (UFS), part of it reserved for system use' },
          { label: 'Operating environment', value: '41–95 °F, 20–80% humidity' },
        ],
      },
      {
        group: 'Display and video output',
        rows: [
          {
            label: 'Handheld and tabletop resolution',
            value: 'Up to 1920 × 1080, following the console’s own screen resolution',
          },
          { label: 'TV mode output', value: 'Up to 3840 × 2160 (4K) at 60 fps' },
          {
            label: 'Higher frame rates',
            value: '120 fps when 1920 × 1080 or 2560 × 1440 is selected',
          },
          {
            label: 'Conditions',
            value:
              '4K, HDR and VRR in TV mode need a supported game and a compatible display, and frame rate is fixed to a maximum of 60 fps at 4K output',
          },
          {
            label: 'VRR in TV mode',
            value: 'Added by a system update released on September 10, 2026',
          },
          { label: 'Video output', value: 'Through the HDMI connector on the dock, in TV mode' },
        ],
      },
      {
        group: 'Joy-Con 2 controllers',
        rows: [
          {
            label: 'Included controllers',
            value: 'Joy-Con 2 (L) in Light Blue and Joy-Con 2 (R) in Light Red',
          },
          { label: 'Attachment', value: 'Magnetic, with a release button on the back to detach' },
          {
            label: 'Size, each controller',
            value: 'Approximately 4.57 in tall × 0.56 in wide × 1.2 in thick (about 11.61 × 1.42 × 3.05 cm)',
          },
          {
            label: 'Weight, each controller',
            value: 'Joy-Con 2 (L) approximately 2.3 oz (about 65 g); Joy-Con 2 (R) approximately 2.4 oz (about 68 g)',
          },
          { label: 'Wireless', value: 'Joy-Con 2 (L): Bluetooth. Joy-Con 2 (R): Bluetooth and NFC.' },
          { label: 'Sensors', value: 'Accelerometer, gyroscope and mouse sensor in each controller' },
          { label: 'Vibration', value: 'HD rumble 2' },
          {
            label: 'Battery',
            value:
              '500 mAh per controller, approximately 20 hours of use and about 3 hours 30 minutes to charge, when attached to the console or to the Joy-Con 2 charging grip',
          },
          {
            label: 'Buttons, left controller',
            value: 'Left Stick (pressable), Up/Down/Left/Right/L/ZL/SL/SR/-, Capture, Release and Sync',
          },
          {
            label: 'Buttons, right controller',
            value: 'Right Stick (pressable), A/B/X/Y/R/ZR/SL/SR/+, HOME, C, Release and Sync',
          },
        ],
      },
      {
        group: 'Dock',
        rows: [
          {
            label: 'Size',
            value:
              'Approximately 4.5 in tall × 7.9 in wide × 2 in thick (about 11.43 × 20.07 × 5.08 cm); the height includes the 0.08 in added by the feet',
          },
          { label: 'Weight', value: 'Approximately 0.84 lb (about 381 g)' },
          {
            label: 'Ports',
            value:
              'Two USB ports (USB 2.0 compatible) on the side, system connector, AC adapter port, HDMI port and LAN port',
          },
        ],
      },
      {
        group: 'Joy-Con 2 Grip and Strap',
        rows: [
          {
            label: 'Grip size',
            value: 'Approximately 4.57 in tall × 5.67 in wide × 1.58 in thick (about 11.61 × 14.40 × 4.01 cm)',
          },
          { label: 'Grip weight', value: 'Approximately 3.35 oz (about 95 g)' },
          {
            label: 'Strap size',
            value:
              'Approximately 4.6 in tall × 0.65 in wide × 0.28 in thick (about 11.68 × 1.65 × 0.71 cm), excluding the cord',
          },
          { label: 'Strap weight', value: 'Approximately 0.25 oz (about 7 g), excluding the cord' },
        ],
      },
      {
        group: 'Battery and power',
        rows: [
          { label: 'Internal battery', value: 'Lithium-ion, 5220 mAh' },
          {
            label: 'Battery life',
            value:
              'Approximately 2 – 6.5 hours; Nintendo describes these as rough estimates that depend on the games played',
          },
          { label: 'Charging time', value: 'Approximately 3 hours while the system is in sleep mode' },
          {
            label: 'USB-C connectors',
            value:
              'Two: the bottom connector charges the console and connects it to the dock, the top one is for accessories or for charging',
          },
        ],
      },
      {
        group: 'Storage and media',
        rows: [
          {
            label: 'Internal storage',
            value:
              '256 GB (UFS), with a portion reserved for system use; Nintendo describes it as eight times the capacity of the original Nintendo Switch',
          },
          {
            label: 'Memory card slot',
            value:
              'Compatible with microSD Express cards only, up to 2 TB; microSD cards that are not Express-compatible can only copy screenshots and videos from a Nintendo Switch',
          },
          {
            label: 'Game card slot',
            value: 'Accepts both Nintendo Switch 2 and Nintendo Switch game cards',
          },
          {
            label: 'Game-key cards',
            value:
              'A game card that holds no game data, only the key to start the game: the first launch downloads the game, and the card must stay inserted to play',
          },
        ],
      },
      {
        group: 'Audio and communication',
        rows: [
          {
            label: 'Audio output',
            value: 'Linear PCM 5.1ch, output through the HDMI connector in TV mode',
          },
          { label: 'Speakers', value: 'Stereo, in an independent enclosure' },
          {
            label: 'Microphone',
            value:
              'Built-in monaural microphone with noise cancellation, echo cancellation and automatic gain control',
          },
          { label: 'Wireless LAN', value: 'Wi-Fi 6' },
          {
            label: 'Wired internet',
            value: 'Through the LAN port on the dock, in TV mode',
          },
          { label: 'Audio jack', value: '3.5 mm four-contact stereo mini-plug (CTIA standard)' },
        ],
      },
      {
        group: 'Built-in features',
        items: [
          'Three play modes: TV, tabletop and handheld',
          'Kickstand with 150 degrees of freedom for tabletop play',
          'Joy-Con 2 can be used as mice, and both at once in compatible games',
          'C button on the right Joy-Con 2 opens GameChat',
          'GameChat needs a Nintendo Switch Online membership, a Nintendo Account and text-message verification; up to 12 people can join with audio, and up to four with a compatible USB camera',
          'Brightness sensor in the console and a mouse sensor in each controller',
          'NFC on the right Joy-Con 2 only',
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Nintendo publishes no RAM capacity, core count or clock speed: its technical-specifications page says only “Custom processor made by NVIDIA.”',
          'No storage read or write speed is published, only the 256 GB capacity and the UFS standard.',
          'No water or dust resistance rating is published for the console.',
          'Nintendo’s product pages state no warranty term; warranty support is handled region by region through Nintendo Support.',
          'The pages read for this sheet do not state a colour for the console body, so none is given here, although the Joy-Con 2 colours are listed in detail.',
          'Battery life is a range rather than a figure, because Nintendo says it depends on the games played.',
          'Beyond “stereo”, Nintendo publishes no figures for the built-in speakers.',
        ],
      },
    ],
  },

  'aula-f75-pro-wireless-keyboard': {
    slug: 'aula-f75-pro-wireless-keyboard',
    priceBox: {
      label: 'Owner-entered price',
      amount: '$64.99',
      asOf: '2026-10-21',
      source: 'Entered by hand by the site owner, October 21, 2026',
    },
    displayName: 'AULA F75 Pro',
    status: 'available',
    // The official AULA F75 Pro listing. It publishes no dimensions, weight,
    // polling rate or in-box list, so none of those appears here. Battery life
    // is AULA's own estimate and is labelled as a claim, not a measurement.
    specSource:
      "AULA's official F75 Pro product page on aulagaming.com (the 'Knob Side-Printed Mechanical Keyboard' listing), checked in October 2026",
    metaDescription:
      'AULA F75 Pro spec sheet: a 75% 81-key gasket-mounted board with hot-swap sockets, tri-mode 2.4 GHz, Bluetooth 5.0 and USB-C, plus an 8,000 mAh battery.',
    // No folder image is used here: the only clean-looking shot of the board
    // turned out to be an AI render whose side-printed legends do not spell real
    // keys ("P10", "FT1", "DNL", "WIR"), so it is not this exact board. The page
    // therefore keeps the catalog record's own image alone.
    highlights: [
      { label: 'Layout', value: '75%, 81 keys' },
      { label: 'Mount', value: 'Gasket' },
      { label: 'Switches', value: 'Hot-swap 3/5-pin' },
      { label: 'Connection', value: '2.4 GHz, BT 5.0, USB-C' },
      { label: 'Battery', value: '8,000 mAh' },
    ],
    keySpecs: [
      { label: 'Layout', value: '75%, 81 keys' },
      { label: 'Mount', value: 'Gasket structure with IXPE, Poron and silicone padding' },
      { label: 'Keycaps', value: 'PBT, side printed' },
      { label: 'Switches', value: 'Pre-lubed linear Reaper switches on the listing reviewed' },
      { label: 'Hot-swap', value: '3-pin and 5-pin switches' },
      { label: 'Connection', value: '2.4 GHz wireless, Bluetooth 5.0, USB-C wired' },
      { label: 'Battery', value: '8,000 mAh' },
      { label: 'Lighting', value: 'South-facing RGB, 16 static and 10 dynamic modes' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'AULA' },
      { label: 'Model', value: 'F75 Pro' },
      { label: 'Form factor', value: '75% compact layout' },
      { label: 'Controls', value: 'Metal multifunction knob for media and lighting' },
      { label: 'Key rollover', value: 'Full N-key rollover with anti-ghosting' },
      { label: 'Systems', value: 'Windows, macOS, Android and iOS' },
      { label: 'Software', value: 'AULA provides a download for key remapping and lighting' },
    ],
    specs: [
      {
        group: 'Layout and build',
        rows: [
          { label: 'Layout', value: '75%, 81 keys' },
          { label: 'Mount', value: 'Gasket mount' },
          { label: 'Dampening', value: 'IXPE, Poron and silicone padding' },
          { label: 'Keycaps', value: 'PBT, side printed' },
          { label: 'Knob', value: 'Metal multifunction control knob' },
          { label: 'Kickstand', value: 'Two-stage' },
        ],
      },
      {
        group: 'Switches',
        rows: [
          { label: 'Switch type', value: 'Pre-lubed linear Reaper switches' },
          { label: 'Stabilisers', value: 'Pre-lubed' },
          { label: 'Hot-swap', value: 'Yes, for 3-pin and 5-pin switches' },
        ],
      },
      {
        group: 'Connection',
        rows: [
          { label: 'Wireless', value: '2.4 GHz' },
          { label: 'Bluetooth', value: 'Bluetooth 5.0' },
          { label: 'Wired', value: 'USB-C' },
          { label: 'Rollover', value: 'Full N-key rollover with anti-ghosting' },
          { label: 'Windows key lock', value: 'Yes' },
        ],
      },
      {
        group: 'Battery and lighting',
        rows: [
          { label: 'Battery', value: '8,000 mAh rechargeable' },
          { label: 'Battery life, backlight on', value: 'About 30 hours, according to AULA' },
          { label: 'Battery life, backlight off', value: 'About 80 hours, according to AULA' },
          { label: 'Lighting', value: 'South-facing RGB, 16 static and 10 dynamic modes' },
        ],
      },
      {
        group: 'Compatibility',
        rows: [
          { label: 'Systems', value: 'Windows, macOS, Android and iOS' },
          { label: 'Software', value: 'AULA download for remapping and lighting' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'AULA publishes no dimensions, weight or polling rate for this model.',
          'The battery figures are AULA\u2019s own estimates: about 30 hours with the backlight on, about 80 with it off.',
          'The listing sells several colour and switch variants, so check which switch the exact one you order carries.',
          'The official page reviewed does not list what is in the box.',
        ],
      },
    ],
  },

  // ── Cars (2026 US model year) ─────────────────────────────────────────────
  // Ten US-market car spec sheets, added 2026-11-24. Every one is a STANDALONE
  // INFORMATIONAL entry: this store does not sell cars, so a car page carries no
  // Amazon link, no manufacturer store button and no affiliate disclosure, and
  // the only price surface is the dated `priceBox` with one figure per trim.
  //
  // Category: `Cars`, which lives in QUICK_LOOK_CATEGORIES in
  // src/data/categories.ts — a Quick Look-only category with no shop aisle, so
  // nothing about these pages reaches the Shop.
  //
  // Prices: the manufacturer's own published starting MSRP for each trim, read
  // from its US site on 2026-11-24. None of these figures is an estimate, and a
  // configuration whose MSRP the manufacturer does not publish is simply left
  // out rather than guessed. Destination/delivery is stated the same way on all
  // ten pages: the MSRP excludes it, and the amount is named where the
  // manufacturer publishes it.
  'tesla-model-y-2026': {
    slug: 'tesla-model-y-2026',
    informational: true,
    displayName: '2026 Tesla Model Y',
    status: 'available',
    product: {
      name: '2026 Tesla Model Y',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Tesla',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Tesla Model Y specs and trims',
      secondaryKeywords: [
        'Tesla Model Y range',
        'Tesla Model Y configurations',
        'Model Y Premium vs Performance',
      ],
      description:
        'Tesla’s five-seat electric SUV, sold in the US as a rear- or all-wheel-drive Model Y, a Premium version, a Performance version and a long-wheelbase six-seat L Premium.',
      features: [
        'Rear-wheel drive, all-wheel drive, Premium, Performance and six-seat L Premium versions',
        '321 miles of EPA range in the rear-wheel-drive Model Y, 327 in the Premium all-wheel drive',
        '0–60 mph in 3.3 seconds and a 155 mph top speed in the Performance',
        '225 kW peak Supercharging, with up to 170 miles added in 15 minutes on some versions',
        '74 cubic feet of cargo space behind the first row',
      ],
    },
    specSource:
      'Tesla’s own US Model Y pages — the design studio configuration list, the range, charging and dimension tables, and Tesla’s option and fee footnotes — read on November 24, 2026',
    metaTitle: '2026 Tesla Model Y Specs, Range and Configurations',
    metaDescription:
      '2026 Tesla Model Y specs by configuration: range, 0–60 mph, wheels, seating and cargo, plus what separates the Premium, Performance and L versions.',
    // Every file in the owner's Tesla Model Y folder is published (2026-11-24):
    // eight source files, eight gallery images. 1.jfif is a byte-for-byte copy
    // of Pearl White Multi-Coat.jfif, so it sits at the end, away from its twin.
    // 4.jfif is a front-cabin photo despite its file name, so it sits with the
    // other interior shots, and Diamond Black.jfif is a Model 3 in a matte wrap.
    images: [
      '/product-images/2026-tesla-model-y-pearl-white-front-three-quarter.webp',
      '/product-images/2026-tesla-model-y-stealth-grey-front-three-quarter-2.webp',
      '/product-images/2026-tesla-model-y-stealth-grey-rear-three-quarter.webp',
      '/product-images/2026-tesla-model-y-stealth-grey-front-three-quarter.webp',
      '/product-images/2026-tesla-model-y-white-interior-overhead.webp',
      '/product-images/2026-tesla-model-y-white-rear-seats.webp',
      '/product-images/2026-tesla-model-y-pearl-white-front-three-quarter-2.webp',
      '/product-images/2026-tesla-model-y-diamond-black-garage.webp',
    ],
    imageAlts: [
      'Tesla Model Y in Pearl White Multi-Coat, front three-quarter studio view',
      'Tesla Model Y in Stealth Grey, front three-quarter studio view',
      'Tesla Model Y in Stealth Grey from the rear, light bar across the tailgate',
      'Tesla Model Y front cabin with white seats and the centre screen showing the car',
      'Tesla Model Y cabin seen from above, white seats and a black dashboard',
      'Tesla Model Y rear seats in white upholstery under a glass roof',
      'Second Pearl White Tesla Model Y studio photo, front three-quarter view',
      'Tesla Model 3 in a matte black wrap, parked in a lit underground car park',
    ],
    highlights: [
      { label: 'Drive', value: 'RWD or AWD' },
      { label: 'EPA range', value: 'Up to 327 mi' },
      { label: '0–60 mph', value: 'From 3.3 s' },
      { label: 'Seats', value: '5 or 6' },
      { label: 'Cargo', value: '74 cu ft' },
    ],
    variants: [
      {
        label: 'Configuration',
        options: [
          { label: 'Rear-Wheel Drive', note: 'Single motor, 18-inch Aperture wheels' },
          { label: 'All-Wheel Drive', note: 'Dual motor, five seats' },
          { label: 'Premium Rear-Wheel Drive', note: 'Single motor, 19-inch Crossflow wheels' },
          { label: 'Premium All-Wheel Drive', note: 'Dual motor, 19-inch Crossflow wheels' },
          { label: 'Performance', note: 'Dual motor, 155 mph top speed' },
          { label: 'L Premium All-Wheel Drive', note: 'Long wheelbase, six seats' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by configuration',
      asOf: '2026-11-24',
      source: 'tesla.com Model Y design studio, read November 24, 2026',
      note: 'Prices may change; check the manufacturer or a dealer. These are Tesla’s vehicle prices and exclude its Destination and Order fees, taxes and other fees — Tesla’s own footnote puts the L Premium at $63,630 once those fees are added, which is $1,640 above its vehicle price.',
      modelPrices: {
        'Rear-Wheel Drive': {
          label: '2026 Model Y Rear-Wheel Drive',
          amount: '$39,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Single motor, rear-wheel drive',
        },
        'All-Wheel Drive': {
          label: '2026 Model Y All-Wheel Drive',
          amount: '$41,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Dual motor, all-wheel drive',
        },
        'Premium Rear-Wheel Drive': {
          label: '2026 Model Y Premium Rear-Wheel Drive',
          amount: '$45,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Single motor with the Premium equipment list',
        },
        'Premium All-Wheel Drive': {
          label: '2026 Model Y Premium All-Wheel Drive',
          amount: '$49,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Dual motor with the Premium equipment list',
        },
        Performance: {
          label: '2026 Model Y Performance',
          amount: '$57,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Dual motor, 3.3 s to 60 mph',
        },
        'L Premium All-Wheel Drive': {
          label: '2026 Model Y L Premium All-Wheel Drive',
          amount: '$61,990',
          asOf: '2026-11-24',
          source: 'Tesla US design studio, read November 24, 2026',
          note: 'Long wheelbase, six seats',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat electric SUV; six seats in the L Premium' },
      { label: 'Drive', value: 'Rear-wheel drive or all-wheel drive, depending on version' },
      { label: 'Transmission', value: 'Single-speed' },
      { label: 'EPA range', value: '321 mi (RWD), 327 mi (Premium AWD), 306 mi (Performance)' },
      { label: '0–60 mph', value: '6.8 s (RWD), 4.3 s (Premium AWD), 3.3 s (Performance)' },
      { label: 'Top speed', value: '125 mph; 155 mph in the Performance' },
      { label: 'Peak charging', value: '225 kW on a Supercharger' },
      { label: 'Cargo', value: '74 cu ft behind the first row' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Tesla' },
      { label: 'Model', value: 'Model Y' },
      { label: 'Length', value: '188.7 in' },
      { label: 'Width', value: '78 in with the mirrors folded, 83.8 in with them extended' },
      { label: 'Height', value: '63.8 in' },
      { label: 'Ground clearance', value: '6.4 in' },
      { label: 'Wheels', value: '18-inch Aperture or 19-inch Crossflow, depending on version' },
      { label: 'Curb weight', value: '4,061 lb (RWD), 4,246 lb (AWD)' },
    ],
    specs: [
      {
        group: 'Powertrain and performance',
        rows: [
          { label: 'Drive', value: 'Rear-wheel drive or all-wheel drive, depending on version' },
          { label: 'Transmission', value: 'Single-speed' },
          { label: '0–60 mph', value: '6.8 s (RWD), 4.3 s (Premium AWD), 3.3 s (Performance)' },
          { label: 'Top speed', value: '125 mph; 155 mph in the Performance' },
          {
            label: 'Battery capacity',
            value: 'Not published by Tesla for the US car, so no kWh figure is listed here',
          },
        ],
      },
      {
        group: 'Range and charging',
        rows: [
          { label: 'EPA range, RWD', value: '321 mi on 18-inch wheels' },
          { label: 'EPA range, Premium AWD', value: '327 mi' },
          { label: 'EPA range, Performance', value: '306 mi' },
          { label: 'Peak Supercharging', value: '225 kW, pay per use' },
          { label: 'Charge speed', value: 'Up to 170 miles added in 15 minutes on some versions' },
          {
            label: 'Home charging',
            value: 'Mobile Connector included; Wall Connector sold separately',
          },
        ],
      },
      {
        group: 'Dimensions and capacity',
        rows: [
          { label: 'Length', value: '188.7 in' },
          { label: 'Width', value: '78 in with the mirrors folded' },
          { label: 'Height', value: '63.8 in' },
          { label: 'Ground clearance', value: '6.4 in' },
          { label: 'Cargo behind the first row', value: '74 cu ft' },
          { label: 'Curb weight', value: '4,061 lb (RWD), 4,246 lb (AWD)' },
          { label: 'Seating', value: 'Five seats; six in the L Premium' },
        ],
      },
      {
        group: 'Wheels, paint and interior',
        rows: [
          { label: 'Wheels', value: '18-inch Aperture or 19-inch Crossflow' },
          {
            label: 'Paint',
            value: 'Stealth Grey, Pearl White Multi-Coat and Diamond Black',
          },
          { label: 'Interior, Model Y', value: 'All Black textile decor' },
          { label: 'Interior, Premium', value: 'All Black microsuede and textile decor' },
          { label: 'Interior option', value: 'Black and White is an extra-cost option on Premium' },
          {
            label: 'Display',
            value: 'Landscape centre touchscreen; Tesla has published it as both 15.4 in and 16 in',
          },
        ],
      },
      {
        group: 'Ownership',
        rows: [
          { label: 'Supercharger access', value: 'Included; charging is billed per use' },
          { label: 'Basic warranty', value: '4 years or 50,000 miles, per Tesla' },
          {
            label: 'Battery and drive unit',
            value: '8 years or 100,000 miles, per Tesla',
          },
          { label: 'Tow hitch', value: 'An extra-cost option on the configurations Tesla lists' },
          {
            label: 'Driver assistance',
            value: 'Full Self-Driving (Supervised) is a paid software option',
          },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Tesla does not publish a battery capacity in kWh for the US Model Y, so this page does not list one.',
          'Tesla’s own tables have shown two different range figures for the all-wheel-drive versions (294 mi in one table, 327 mi in another), so check the figure for the exact configuration on tesla.com.',
          'The 0–60 mph figures are Tesla’s own and are not independently measured here.',
          'The six-seat layout is only offered on the L Premium; the other configurations seat five.',
          'Every figure here is the manufacturer’s claim; this page is not a road test.',
        ],
      },
    ],
  },

  'toyota-corolla-2026': {
    slug: 'toyota-corolla-2026',
    informational: true,
    displayName: '2026 Toyota Corolla',
    status: 'available',
    product: {
      name: '2026 Toyota Corolla',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Toyota',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Toyota Corolla specs and trims',
      secondaryKeywords: [
        'Toyota Corolla Hybrid specs',
        '2026 Corolla trims compared',
        'Corolla LE vs SE vs XSE',
      ],
      description:
        'Toyota’s compact sedan, sold in the US in six grades across a 2.0-litre petrol engine and a 1.8-litre hybrid, with all-wheel drive offered on two of the hybrid grades.',
      features: [
        'Six grades: LE, SE, XSE, Hybrid LE, Hybrid SE and Hybrid XLE',
        '2.0-litre petrol engine with 169 hp, or a 1.8-litre hybrid with 138 hp net',
        'Up to 50 mpg combined in the Hybrid LE and Hybrid XLE, per Toyota',
        'Electronic all-wheel drive available on the Hybrid LE and Hybrid SE',
        'Blind spot monitoring and rear cross-traffic alert now standard on every grade',
      ],
    },
    specSource:
      'Toyota’s 2026 Corolla pages on toyota.com — the grade selector, the per-grade comparison summaries, the interior tour and Toyota’s colour and wheel data — plus Toyota USA Newsroom’s 2026 Corolla releases, read on November 24, 2026',
    metaTitle: '2026 Toyota Corolla Specs, Trims and MPG',
    metaDescription:
      '2026 Toyota Corolla specs for all six grades: petrol and hybrid engines, estimated mpg, wheel and screen sizes, and the equipment each grade adds.',
    images: [
      '/product-images/2026-toyota-corolla-classic-silver-front-three-quarter.webp',
      '/product-images/2026-toyota-corolla-blueprint-rear-three-quarter.webp',
      '/product-images/2026-toyota-corolla-black-red-interior-dashboard.webp',
      '/product-images/2026-toyota-corolla-sport-seats-close-up.webp',
      '/product-images/2026-toyota-corolla-driver-view.webp',
      '/product-images/2026-toyota-corolla-rear-seats.webp',
    ],
    imageAlts: [
      'Toyota Corolla sedan in Classic Silver Metallic, front three-quarter view',
      'Toyota Corolla in Blueprint blue with a black spoiler, rear three-quarter view',
      'Toyota Corolla dashboard in black with red trim and a touchscreen',
      'Toyota Corolla front seats in black with red striped inserts',
      'Toyota Corolla driver’s view of the steering wheel and centre screen',
      'Toyota Corolla rear bench in black fabric with red stitching',
    ],
    highlights: [
      { label: 'Grades', value: '6' },
      { label: 'Petrol engine', value: '2.0L, 169 hp' },
      { label: 'Hybrid', value: '1.8L, 138 hp' },
      { label: 'Best combined', value: '50 mpg' },
      { label: 'Drive', value: 'FWD or AWD' },
    ],
    variants: [
      {
        label: 'Grade',
        options: [
          { label: 'LE', note: '2.0-litre petrol, front-wheel drive, 16-inch steel wheels' },
          { label: 'SE', note: '2.0-litre petrol, front-wheel drive, 18-inch alloys' },
          { label: 'XSE', note: '2.0-litre petrol, front-wheel drive, 10.5-inch screen' },
          { label: 'Hybrid LE', note: '1.8-litre hybrid, front-wheel drive' },
          { label: 'Hybrid LE AWD', note: '1.8-litre hybrid, electronic all-wheel drive' },
          { label: 'Hybrid SE', note: '1.8-litre hybrid, front-wheel drive, sport trim' },
          { label: 'Hybrid SE AWD', note: '1.8-litre hybrid, electronic all-wheel drive' },
          { label: 'Hybrid XLE', note: '1.8-litre hybrid, front-wheel drive, moonroof' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by grade',
      asOf: '2026-11-24',
      source: 'toyota.com 2026 Corolla grade selector and comparison pages, read November 24, 2026',
      note: 'Prices may change; check the manufacturer or a dealer. Toyota’s MSRPs exclude its delivery, processing and handling charge — toyota.com lists $1,295 for the 2026 Corolla — as well as taxes and dealer fees. The Hybrid SE all-wheel-drive figure comes from Toyota’s own comparison summary for that exact configuration; the grade selector lists the front-wheel-drive grades only.',
      modelPrices: {
        LE: {
          label: '2026 Corolla LE',
          amount: '$23,125',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '2.0-litre petrol, front-wheel drive',
        },
        SE: {
          label: '2026 Corolla SE',
          amount: '$25,565',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '2.0-litre petrol, front-wheel drive, 18-inch alloys',
        },
        XSE: {
          label: '2026 Corolla XSE',
          amount: '$28,840',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '2.0-litre petrol, front-wheel drive, 10.5-inch screen',
        },
        'Hybrid LE': {
          label: '2026 Corolla Hybrid LE',
          amount: '$24,975',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '1.8-litre hybrid, front-wheel drive',
        },
        'Hybrid LE AWD': {
          label: '2026 Corolla Hybrid LE with all-wheel drive',
          amount: '$26,375',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla comparison page, read November 24, 2026',
          note: '1.8-litre hybrid, electronic all-wheel drive',
        },
        'Hybrid SE': {
          label: '2026 Corolla Hybrid SE',
          amount: '$27,415',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '1.8-litre hybrid, front-wheel drive',
        },
        'Hybrid SE AWD': {
          label: '2026 Corolla Hybrid SE with all-wheel drive',
          amount: '$28,815',
          asOf: '2026-11-25',
          source: 'Toyota.com 2026 Corolla comparison summary, read November 25, 2026',
          note: '1.8-litre hybrid, electronic all-wheel drive',
        },
        'Hybrid XLE': {
          label: '2026 Corolla Hybrid XLE',
          amount: '$29,340',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 Corolla, read November 24, 2026',
          note: '1.8-litre hybrid, front-wheel drive, moonroof',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Four-door compact sedan, five seats' },
      { label: 'Petrol engine', value: '2.0-litre four-cylinder, 169 hp and 151 lb-ft' },
      { label: 'Hybrid system', value: '1.8-litre four-cylinder with Toyota’s hybrid system, 138 hp net' },
      { label: 'Transmission', value: 'CVT on petrol grades, electronically controlled CVT on hybrids' },
      { label: 'Drive', value: 'Front-wheel drive; all-wheel drive on the hybrid LE and SE' },
      { label: 'Estimated combined mpg', value: '35 (LE), 34 (SE, XSE), 50 (Hybrid LE, Hybrid XLE)' },
      { label: 'Wheels', value: '16-inch steel on LE and Hybrid LE; 18-inch alloys on SE, XSE and Hybrid SE; 16-inch alloys on Hybrid XLE' },
      { label: 'Touchscreen', value: '8-inch on LE and SE; 10.5-inch on XSE and Hybrid XLE' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Toyota' },
      { label: 'Model', value: 'Corolla' },
      { label: 'Model year', value: '2026' },
      { label: 'Grades', value: 'LE, SE, XSE, Hybrid LE, Hybrid SE, Hybrid XLE' },
      { label: 'Seating', value: 'Five, with a 60/40 split rear seat' },
      { label: 'Safety system', value: 'Toyota Safety Sense 3.0 on every grade' },
      { label: 'Blind spot monitor', value: 'Standard on every grade for 2026' },
      { label: 'Fuel type', value: 'Regular unleaded petrol, or petrol-electric hybrid' },
    ],
    specs: [
      {
        group: 'Engines and drivetrains',
        rows: [
          { label: 'Petrol engine', value: '2.0-litre Dynamic Force four-cylinder, 169 hp at 6,600 rpm, 151 lb-ft at 4,400 rpm' },
          { label: 'Hybrid engine', value: '1.8-litre four-cylinder with two motor-generators, 138 hp net combined' },
          { label: 'Petrol transmission', value: 'Dynamic-Shift CVT' },
          { label: 'Hybrid transmission', value: 'Electronically controlled CVT' },
          { label: 'Drive', value: 'Front-wheel drive; electronic all-wheel drive on Hybrid LE and Hybrid SE' },
        ],
      },
      {
        group: 'Estimated economy',
        rows: [
          { label: 'LE', value: '32 city / 41 highway / 35 combined mpg' },
          { label: 'SE', value: '31 / 40 / 34 mpg' },
          { label: 'XSE', value: '31 / 38 / 34 mpg' },
          { label: 'Hybrid LE, Hybrid XLE', value: '53 / 46 / 50 mpg' },
          { label: 'Hybrid LE AWD', value: '51 / 44 / 48 mpg' },
          { label: 'Hybrid SE', value: '50 / 43 / 47 mpg' },
          {
            label: 'How Toyota labels them',
            value: 'Manufacturer-estimated, not EPA-certified, on Toyota’s own pages',
          },
        ],
      },
      {
        group: 'Wheels, screens and equipment',
        rows: [
          { label: 'Wheels', value: '16-inch steel (LE, Hybrid LE), 18-inch graphite alloys (SE, XSE, Hybrid SE), 16-inch alloys (Hybrid XLE)' },
          { label: 'Touchscreen', value: '8-inch on LE and SE; 10.5-inch on XSE and Hybrid XLE' },
          { label: 'Instrument cluster', value: '7-inch digital on LE and SE; 12.3-inch digital on XSE and Hybrid XLE' },
          { label: 'Audio', value: 'Six speakers; nine-speaker JBL audio optional on XSE and Hybrid XLE' },
          { label: 'Moonroof', value: 'Standard on XSE and Hybrid XLE, not offered on LE' },
          { label: 'Seats', value: 'Fabric on LE and SE; SofTex-trimmed heated front seats with an eight-way power driver’s seat on XSE and Hybrid XLE' },
          { label: 'Wireless charging', value: 'Standard on XSE, optional elsewhere' },
        ],
      },
      {
        group: 'Safety and driver assistance',
        rows: [
          { label: 'Toyota Safety Sense', value: '3.0, standard on every grade' },
          { label: 'Blind spot monitor', value: 'Standard on every grade for 2026, with rear cross-traffic alert' },
          { label: 'Cruise control', value: 'Adaptive cruise control standard' },
          { label: 'Parking aids', value: 'Rear camera standard; front and rear parking assist on higher grades' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          {
            label: 'Paint',
            value: 'Ice Cap, Classic Silver Metallic, Celestite, Underground, Midnight Black Metallic, Blueprint, Wind Chill Pearl and Ruby Flare Pearl',
          },
          { label: 'Two-tone', value: 'The SE and XSE offer a two-tone finish with a Midnight Black Metallic roof' },
          { label: 'Interior, LE', value: 'Black fabric' },
          { label: 'Interior, SE', value: 'Moonstone premium fabric' },
          { label: 'Interior, XSE', value: 'Black and red SofTex and fabric mixed media' },
          { label: 'Interior, Hybrid XLE', value: 'Macadamia and mocha SofTex' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'All-wheel drive is a hybrid-only option here: no petrol grade offers it. Toyota offers it on the Hybrid LE and the Hybrid SE, and the Hybrid XLE is front-wheel drive only.',
          'The two-tone roof is limited to the SE and XSE, and not every paint colour is offered on every grade.',
          'Toyota’s own monthly mpg figures are manufacturer estimates on its consumer pages, not EPA-certified labels.',
          'A complete per-grade interior colour matrix is not published on the toyota.com pages that render, so only the pairings Toyota states are listed here.',
        ],
      },
    ],
  },

  'ford-f-150-2026': {
    slug: 'ford-f-150-2026',
    informational: true,
    displayName: '2026 Ford F-150',
    status: 'available',
    product: {
      name: '2026 Ford F-150',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Ford',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Ford F-150 specs and trims',
      secondaryKeywords: [
        'Ford F-150 engine options',
        'F-150 towing capacity',
        'F-150 trims compared',
      ],
      description:
        'Ford’s full-size pickup, sold in the US in eight trims from the work-grade XL to the Raptor, with four mainstream engines, a full hybrid option and rear- or four-wheel drive.',
      features: [
        'Eight trims: XL, STX, XLT, Lariat, Tremor, King Ranch, Platinum and Raptor',
        'Four mainstream engines plus the 3.5-litre PowerBoost full hybrid',
        'Up to 13,500 lb of maximum towing with the 3.5-litre EcoBoost V6, per Ford',
        'Pro Power Onboard generator output up to 7.2 kW on selected configurations',
        '12-inch centre touchscreen and 12-inch digital cluster on higher trims',
      ],
    },
    specSource:
      'Ford’s 2026 F-150 pages on ford.com — the model line-up, per-trim model pages, the specifications page and the pricing disclosure — together with Ford’s 2026 F-150 technical specification sheet and order guide from Ford’s media site, read on November 24, 2026',
    metaTitle: '2026 Ford F-150 Specs, Engines and Towing',
    metaDescription:
      '2026 Ford F-150 specs: engine outputs, towing and payload ratings, the trim ladder from XL to Raptor, and which cab, engine and drive layouts Ford offers.',
    images: [
      '/product-images/2026-ford-f-150-black-front-three-quarter-snow.webp',
      '/product-images/2026-ford-f-150-raptor-grey-front-three-quarter.webp',
      '/product-images/2026-ford-f-150-grey-leather-interior.webp',
      '/product-images/2026-ford-f-150-raptor-tailgate-exhaust.webp',
      '/product-images/2026-ford-f-150-classic-grille-close-up.webp',
      '/product-images/2026-ford-f-series-ranger-dealer-lot.webp',
      '/product-images/2026-ford-f-series-ranger-roof-tent.webp',
    ],
    // Every file in the owner's F-150 folder is published (2026-11-24). The last
    // two are Ford Rangers rather than F-150s, so their alt text names a Ranger.
    imageAlts: [
      'Black Ford F-150 pickup parked on a snowy forest track, front view',
      'Grey Ford F-150 Raptor with off-road lights and RAPTOR bedside graphics',
      'Ford F-150 cabin with grey leather seats and a large centre touchscreen',
      'Ford F-150 Raptor tailgate with FORD lettering and a side exhaust outlet',
      'Grille and round headlights of a classic orange Ford F-Series pickup',
      'Three Ford Ranger pickups parked outside a Ford dealership building',
      'Ford Ranger with a roof tent and a tray rack on a steep off-road track',
    ],
    highlights: [
      { label: 'Trims', value: '8' },
      { label: 'Engines', value: '4 + hybrid' },
      { label: 'Max towing', value: '13,500 lb' },
      { label: 'Max payload', value: '2,440 lb' },
      { label: 'Drive', value: '4x2 or 4x4' },
    ],
    variants: [
      {
        label: 'Trim',
        options: [
          { label: 'XL', note: '2.7-litre EcoBoost V6, 4x2 or 4x4, cloth seats' },
          { label: 'STX', note: '2.7-litre EcoBoost V6, sport cloth, 20-inch wheels' },
          { label: 'XLT', note: '2.7-litre EcoBoost V6, 4x2 or 4x4, chrome or black appearance' },
          { label: 'Lariat', note: '3.5-litre EcoBoost V6, leather-trimmed seats, 12-inch screens' },
          { label: 'Tremor', note: '3.5-litre EcoBoost V6, four-wheel drive only, off-road hardware' },
          { label: 'King Ranch', note: '3.5-litre EcoBoost V6, Del Rio leather, two-tone paint' },
          { label: 'Platinum', note: '3.5-litre EcoBoost V6, multicontour leather, 22-inch wheels' },
          { label: 'Raptor', note: '3.5-litre high-output EcoBoost V6, four-wheel drive only' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'ford.com 2026 F-150 model pages and pricing page, read November 24, 2026',
      note: 'Prices may change; check the manufacturer or a dealer. Ford’s starting MSRPs exclude destination and delivery — ford.com lists a $2,795 destination charge for the 2026 F-150 — as well as taxes, dealer fees and any extra-cost paint.',
      modelPrices: {
        XL: {
          label: '2026 F-150 XL',
          amount: '$39,585',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '2.7-litre EcoBoost V6 base truck',
        },
        STX: {
          label: '2026 F-150 STX',
          amount: '$41,855',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '2.7-litre EcoBoost V6, sport cloth',
        },
        XLT: {
          label: '2026 F-150 XLT',
          amount: '$44,695',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '2.7-litre EcoBoost V6, mid-grade equipment',
        },
        Lariat: {
          label: '2026 F-150 Lariat',
          amount: '$59,560',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '3.5-litre EcoBoost V6, leather-trimmed seats',
        },
        Tremor: {
          label: '2026 F-150 Tremor',
          amount: '$64,915',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '3.5-litre EcoBoost V6, four-wheel drive only',
        },
        'King Ranch': {
          label: '2026 F-150 King Ranch',
          amount: '$65,825',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '3.5-litre EcoBoost V6, Del Rio leather',
        },
        Platinum: {
          label: '2026 F-150 Platinum',
          amount: '$68,800',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150, read November 24, 2026',
          note: '3.5-litre EcoBoost V6, multicontour leather',
        },
        Raptor: {
          label: '2026 F-150 Raptor',
          amount: '$79,005',
          asOf: '2026-11-24',
          source: 'Ford.com 2026 F-150 Raptor page, read November 24, 2026',
          note: '3.5-litre high-output EcoBoost V6, four-wheel drive only',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Full-size pickup, two or four doors depending on cab' },
      { label: 'Base engine', value: '2.7-litre EcoBoost V6, 325 hp and 400 lb-ft' },
      { label: 'Optional engines', value: '3.5-litre EcoBoost V6, 5.0-litre V8, 3.5-litre PowerBoost full hybrid' },
      { label: 'Raptor engine', value: '3.5-litre high-output EcoBoost V6, 450 hp and 510 lb-ft' },
      { label: 'Transmission', value: 'Ten-speed automatic' },
      { label: 'Drive', value: '4x2 or 4x4; four-wheel drive only on Tremor and Raptor' },
      { label: 'Maximum towing', value: '13,500 lb with the 3.5-litre EcoBoost V6, per Ford' },
      { label: 'Maximum payload', value: '2,440 lb with the 3.5-litre EcoBoost V6, per Ford' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Ford' },
      { label: 'Model', value: 'F-150' },
      { label: 'Model year', value: '2026' },
      { label: 'Trims', value: 'XL, STX, XLT, Lariat, Tremor, King Ranch, Platinum, Raptor' },
      { label: 'Paint', value: 'Ten colours, including Agate Black Metallic, Avalanche and Ruby Red Metallic Tinted Clearcoat' },
      { label: 'Generator', value: 'Pro Power Onboard, 2.0 kW, 2.4 kW or 7.2 kW depending on configuration' },
      { label: 'Screens', value: '12-inch centre touchscreen and 12-inch digital cluster on higher trims' },
      { label: 'Driver assistance', value: 'Ford Co-Pilot360 Assist 2.0 on Lariat and above, with BlueCruise available' },
    ],
    specs: [
      {
        group: 'Engines',
        rows: [
          { label: '2.7-litre EcoBoost V6', value: '325 hp, 400 lb-ft; standard on XL, STX and XLT' },
          { label: '3.5-litre EcoBoost V6', value: '400 hp, 500 lb-ft; standard on Lariat, Tremor, King Ranch and Platinum' },
          { label: '5.0-litre V8', value: '400 hp, 410 lb-ft; optional on XL, STX, XLT, Lariat and Tremor' },
          { label: '3.5-litre PowerBoost full hybrid V6', value: '430 hp; Ford quotes 578 lb-ft on its consumer pages and 570 lb-ft on its technical sheet' },
          { label: '3.5-litre high-output EcoBoost V6', value: '450 hp, 510 lb-ft; Raptor only' },
          { label: 'Transmission', value: 'Ten-speed automatic across the range' },
        ],
      },
      {
        group: 'Drivetrains and capability',
        rows: [
          { label: 'Drive', value: '4x2 or 4x4 on XL, STX, XLT, Lariat, King Ranch and Platinum' },
          { label: 'Four-wheel drive only', value: 'Tremor and Raptor' },
          { label: 'Maximum towing', value: '13,500 lb, per Ford' },
          { label: 'Maximum payload', value: '2,440 lb, per Ford' },
          { label: 'Transfer cases', value: 'Electronic shift-on-the-fly on XL, STX and XLT; torque-on-demand two-speed on Lariat and above' },
          { label: 'Off-road package', value: 'FX4 Off-Road Package, 4x4 models, with skid plates and off-road-tuned shocks' },
        ],
      },
      {
        group: 'Cabins, technology and comfort',
        rows: [
          { label: 'Screens', value: '12-inch centre touchscreen and 12-inch digital cluster on higher trims' },
          { label: 'Infotainment', value: 'SYNC 4 with wireless Apple CarPlay and Android Auto' },
          { label: 'Audio', value: 'B&O systems with eight or fourteen speakers, depending on trim' },
          { label: 'Roof', value: 'Twin-panel moonroof available' },
          { label: 'Tailgate', value: 'Pro Access Tailgate available, with a bed utility package on several trims' },
          { label: 'Head-up display', value: 'Available on Lariat, King Ranch and Tremor' },
        ],
      },
      {
        group: 'Trim equipment',
        rows: [
          { label: 'XL', value: 'Cloth 40/20/40 seats, vinyl floor covering, urethane steering wheel' },
          { label: 'STX', value: 'Sport cloth seats, 20-inch wheels, black exterior trim' },
          { label: 'XLT', value: 'Cloth seats, wrapped steering wheel, chrome or black appearance packages' },
          { label: 'Lariat', value: 'Leather-trimmed and ActiveX seats, heated and ventilated, 12-inch screens' },
          { label: 'Tremor', value: 'Black sport cloth with orange stitching, off-road hardware, four-wheel drive' },
          { label: 'King Ranch', value: 'Del Rio leather, wood trim, two-tone paint treatment' },
          { label: 'Platinum', value: 'Multicontour leather, brushed aluminium accents, 22-inch wheels' },
          { label: 'Raptor', value: 'Cloth buckets with optional Recaro leather, long-travel off-road suspension' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          { label: 'Paint', value: 'Agate Black Metallic, Antimatter Blue Metallic, Argon Blue Metallic, Avalanche, Carbonized Gray Metallic, Iconic Silver Metallic, Marsh Gray, Oxford White, Ruby Red Metallic Tinted Clearcoat and Star White Metallic Tri-Coat' },
          { label: 'Two-tone', value: 'King Ranch and Platinum offer two-tone paint with a Marsh Gray lower accent' },
          { label: 'Interior colours', value: 'Black, Smoked Truffle and Medium Dark Slate, depending on trim' },
          { label: 'Materials', value: 'Cloth on XL and XLT, ActiveX and leather on Lariat, Del Rio leather on King Ranch, multicontour leather on Platinum' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Ford’s own documents disagree on the PowerBoost hybrid’s torque: 578 lb-ft on the consumer site, 570 lb-ft on the technical specification sheet.',
          'Not every engine is available on every trim, and the 5.0-litre V8 is not offered on King Ranch or Platinum.',
          'The Tremor and Raptor are four-wheel drive only.',
          'Ford publishes colours per trim rather than as one table, so the full ten-colour list is not available on every trim.',
          'The F-Series sales ranking quoted on this page covers the whole F-Series line, not the F-150 on its own.',
        ],
      },
    ],
  },

  'toyota-rav4-2026': {
    slug: 'toyota-rav4-2026',
    informational: true,
    displayName: '2026 Toyota RAV4',
    status: 'available',
    product: {
      name: '2026 Toyota RAV4',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Toyota',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Toyota RAV4 specs and trims',
      secondaryKeywords: [
        'RAV4 hybrid vs plug-in hybrid',
        '2026 RAV4 trims compared',
        'RAV4 Woodland specs',
      ],
      description:
        'Toyota’s compact SUV, sold in the US only as a hybrid or a plug-in hybrid, with front- or all-wheel drive on the hybrid and standard all-wheel drive on the plug-in.',
      features: [
        'Every 2026 RAV4 is a hybrid or a plug-in hybrid; there is no petrol-only version',
        '226 hp in the front-wheel-drive hybrid, 236 hp with all-wheel drive, 324 hp in the plug-in',
        'Up to 52 miles of all-electric range in the plug-in SE, per Toyota',
        '43 mpg combined in the front-wheel-drive hybrid, per Toyota',
        'Woodland and GR SPORT grades add off-road and performance hardware',
      ],
    },
    specSource:
      'Toyota’s 2026 RAV4 and RAV4 Plug-in Hybrid pages on toyota.com — including the grade selector, the interior tour and the delivery-charge disclosure — plus Toyota USA Newsroom’s 2026 RAV4 product releases, read on November 24, 2026',
    metaTitle: '2026 Toyota RAV4 Specs, Hybrid and PHEV Trims',
    metaDescription:
      '2026 Toyota RAV4 specs across hybrid and plug-in grades: system output, all-electric range, drivetrains, cargo and the equipment each grade adds.',
    images: [
      '/product-images/2026-toyota-rav4-silver-front-three-quarter.webp',
      '/product-images/2026-toyota-rav4-desert-front-three-quarter.webp',
      '/product-images/2026-toyota-rav4-white-rear-three-quarter.webp',
      '/product-images/2026-toyota-rav4-black-interior-dashboard.webp',
      '/product-images/2026-toyota-rav4-earlier-generation-interior.webp',
      '/product-images/2026-toyota-rav4-black-tan-seats-glass-roof.webp',
    ],
    // Every file in the owner's RAV4 folder is published (2026-11-24). The fifth
    // image is an earlier-generation RAV4 cabin, and its alt says so.
    imageAlts: [
      'Toyota RAV4 in silver, front three-quarter studio view with black wheels',
      'Toyota RAV4 with roof rails parked on desert dirt, front three-quarter view',
      'Toyota RAV4 in white, rear three-quarter view with black lower cladding',
      'Toyota RAV4 dashboard with a wide touchscreen and black upholstery',
      'Interior of an earlier-generation Toyota RAV4 with the older dashboard layout',
      'Black and tan leather seats under a glass roof in the rear cabin',
    ],
    highlights: [
      { label: 'Grades', value: '10' },
      { label: 'Hybrid output', value: '226–236 hp' },
      { label: 'Plug-in output', value: '324 hp' },
      { label: 'Electric range', value: 'Up to 52 mi' },
      { label: 'Best combined', value: '43 mpg' },
    ],
    variants: [
      {
        label: 'Grade',
        options: [
          { label: 'Hybrid LE (FWD)', note: '2.5-litre hybrid, front-wheel drive' },
          { label: 'Hybrid LE (AWD)', note: '2.5-litre hybrid, all-wheel drive' },
          { label: 'Hybrid SE (FWD)', note: '2.5-litre hybrid, front-wheel drive, sport trim' },
          { label: 'Hybrid XLE Premium (FWD)', note: '2.5-litre hybrid, front-wheel drive, power liftgate' },
          { label: 'Hybrid XLE Premium (AWD)', note: '2.5-litre hybrid, all-wheel drive' },
          { label: 'Hybrid Woodland (AWD)', note: '2.5-litre hybrid, all-wheel drive, all-terrain tyres' },
          { label: 'Hybrid XSE (AWD)', note: '2.5-litre hybrid, all-wheel drive, sport trim' },
          { label: 'Hybrid Limited (AWD)', note: '2.5-litre hybrid, all-wheel drive, panoramic roof' },
          { label: 'Plug-in SE (AWD)', note: '324 hp plug-in hybrid, all-wheel drive' },
          { label: 'Plug-in Woodland (AWD)', note: '324 hp plug-in hybrid, all-wheel drive, off-road kit' },
          { label: 'Plug-in XSE (AWD)', note: '324 hp plug-in hybrid, all-wheel drive, 11 kW charging' },
          { label: 'GR SPORT (AWD)', note: '324 hp plug-in hybrid, GR-tuned suspension' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by grade',
      asOf: '2026-11-24',
      source: 'toyota.com 2026 RAV4 and RAV4 Plug-in Hybrid pages, read November 24, 2026',
      note: 'Prices may change; check the manufacturer or a dealer. Toyota’s MSRPs exclude its delivery, processing and handling charge — toyota.com lists $1,595 for the RAV4 family — as well as taxes and dealer fees.',
      modelPrices: {
        'Hybrid LE (FWD)': {
          label: '2026 RAV4 Hybrid LE, front-wheel drive',
          amount: '$31,900',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4, read November 24, 2026',
          note: '2.5-litre hybrid, front-wheel drive',
        },
        'Hybrid LE (AWD)': {
          label: '2026 RAV4 Hybrid LE, all-wheel drive',
          amount: '$33,300',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4, read November 24, 2026',
          note: '2.5-litre hybrid, all-wheel drive',
        },
        'Hybrid SE (FWD)': {
          label: '2026 RAV4 Hybrid SE, front-wheel drive',
          amount: '$34,700',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4, read November 24, 2026',
          note: '2.5-litre hybrid, front-wheel drive',
        },
        'Hybrid XLE Premium (FWD)': {
          label: '2026 RAV4 Hybrid XLE Premium, front-wheel drive',
          amount: '$36,100',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4, read November 24, 2026',
          note: '2.5-litre hybrid, front-wheel drive',
        },
        'Hybrid XLE Premium (AWD)': {
          label: '2026 RAV4 Hybrid XLE Premium, all-wheel drive',
          amount: '$37,500',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4, read November 24, 2026',
          note: '2.5-litre hybrid, all-wheel drive',
        },
        'Hybrid Woodland (AWD)': {
          label: '2026 RAV4 Hybrid Woodland',
          amount: '$39,900',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: 'All-wheel drive only, all-terrain tyres',
        },
        'Hybrid XSE (AWD)': {
          label: '2026 RAV4 Hybrid XSE',
          amount: '$41,300',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: 'All-wheel drive only, sport trim',
        },
        'Hybrid Limited (AWD)': {
          label: '2026 RAV4 Hybrid Limited',
          amount: '$43,300',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: 'All-wheel drive only, panoramic roof',
        },
        'Plug-in SE (AWD)': {
          label: '2026 RAV4 Plug-in Hybrid SE',
          amount: '$41,500',
          asOf: '2026-11-24',
          source: 'Toyota.com 2026 RAV4 Plug-in Hybrid, read November 24, 2026',
          note: '324 hp, 52 miles of electric range',
        },
        'Plug-in Woodland (AWD)': {
          label: '2026 RAV4 Plug-in Hybrid Woodland',
          amount: '$45,300',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: '324 hp, off-road equipment',
        },
        'Plug-in XSE (AWD)': {
          label: '2026 RAV4 Plug-in Hybrid XSE',
          amount: '$47,200',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: '324 hp, 11 kW charging with DC fast charging',
        },
        'GR SPORT (AWD)': {
          label: '2026 RAV4 GR SPORT',
          amount: '$48,500',
          asOf: '2026-11-24',
          source: 'Toyota USA Newsroom 2026 RAV4 release, read November 24, 2026',
          note: '324 hp, GR-tuned suspension and 20-inch wheels',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat compact SUV' },
      { label: 'Hybrid system', value: '2.5-litre four-cylinder with two motor-generators, 226 hp front-wheel drive or 236 hp all-wheel drive' },
      { label: 'Plug-in hybrid', value: '2.5-litre four-cylinder with two motor-generators and a rear motor, 324 hp, all-wheel drive only' },
      { label: 'Transmission', value: 'Electronically controlled CVT' },
      { label: 'Estimated combined mpg', value: '43 mpg (hybrid FWD), 42 mpg (hybrid LE AWD), 40 mpg (plug-in XSE)' },
      { label: 'All-electric range', value: 'Up to 52 miles in the plug-in SE, per Toyota' },
      { label: 'Instrument cluster', value: '12.3-inch digital on every grade' },
      { label: 'Safety system', value: 'Toyota Safety Sense 4.0 on every grade' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Toyota' },
      { label: 'Model', value: 'RAV4' },
      { label: 'Model year', value: '2026' },
      { label: 'Powertrains', value: 'Hybrid and plug-in hybrid; no petrol-only version for 2026' },
      { label: 'Grades', value: 'Ten across the hybrid and plug-in hybrid ranges' },
      { label: 'Seating', value: 'Five' },
      { label: 'Towing, Woodland', value: '3,500 lb, per Toyota' },
      { label: 'Paint', value: 'Ten colours, four of them new for 2026' },
    ],
    specs: [
      {
        group: 'Powertrains',
        rows: [
          { label: 'Hybrid, front-wheel drive', value: '226 hp net combined' },
          { label: 'Hybrid, all-wheel drive', value: '236 hp net combined' },
          { label: 'Plug-in hybrid', value: '324 hp net combined, 0–60 mph in 5.4 s, all-wheel drive only' },
          { label: 'Transmission', value: 'Electronically controlled CVT' },
          { label: 'Petrol-only version', value: 'None for 2026; every grade is a hybrid or a plug-in hybrid' },
        ],
      },
      {
        group: 'Economy and electric range',
        rows: [
          { label: 'Hybrid LE, SE and XLE Premium, front-wheel drive', value: '47 city / 40 highway / 43 combined mpg' },
          { label: 'Hybrid LE and SE, all-wheel drive', value: '45 / 39 / 42 mpg' },
          { label: 'Hybrid XLE Premium, all-wheel drive', value: '45 / 38 / 41 mpg' },
          { label: 'Hybrid Woodland', value: '41 / 35 / 38 mpg' },
          { label: 'Hybrid XSE and Limited', value: '43 / 31 / 42 mpg' },
          { label: 'Plug-in SE and XSE', value: '52 miles of electric range; 43 / 36 / 40 mpg on petrol alone' },
          { label: 'Plug-in Woodland', value: '49 miles of electric range; 42 / 35 / 38 mpg on petrol alone' },
          { label: 'GR SPORT', value: '48 miles of electric range; 41 / 34 / 37 mpg on petrol alone' },
        ],
      },
      {
        group: 'Charging, plug-in grades',
        rows: [
          { label: 'SE and GR SPORT', value: '7 kW onboard charger, J1772 connector' },
          { label: 'XSE and Woodland', value: '11 kW onboard charger, CCS1 with DC fast charging' },
          { label: 'DC fast charging', value: '10–80 per cent in around 30 minutes, per Toyota' },
          { label: 'Home charging', value: 'Charge at home with a Level 2 charger; Toyota does not include one in the price' },
        ],
      },
      {
        group: 'Equipment by grade',
        rows: [
          { label: 'Standard on every grade', value: '12.3-inch digital cluster, Toyota Safety Sense 4.0, blind spot monitor with rear cross-traffic alert, wireless Apple CarPlay and Android Auto' },
          { label: 'LE, SE and XLE Premium', value: '10.5-inch multimedia screen' },
          { label: 'XLE Premium', value: '18-inch wheels, power liftgate, SofTex eight-way power driver’s seat, heated front seats, wireless charger' },
          { label: 'Limited', value: 'Panoramic glass roof, hands-free power liftgate, 12.9-inch multimedia screen, nine-speaker JBL audio, ventilated front seats' },
          { label: 'Woodland', value: 'All-wheel drive, all-terrain tyres, 8.5 in of ground clearance, Multi-Terrain Select, 3,500 lb towing' },
          { label: 'GR SPORT', value: '20-inch wheels with summer tyres, GR-tuned suspension and steering, front lip and rear wing' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          { label: 'Paint', value: 'Ice Cap, Midnight Black Metallic, Storm Cloud, Meteor Shower, Ruby Flare Pearl, Wind Chill Pearl, Blueprint, Everest, Urban Rock and Supersonic Red' },
          { label: 'Two-tone', value: 'Meteor Shower and Storm Cloud with a black roof; Supersonic Red with a black roof is GR SPORT only' },
          { label: 'Interior, LE', value: 'Black fabric' },
          { label: 'Interior, SE', value: 'Black and blue fabric' },
          { label: 'Interior, XLE Premium', value: 'Harvest beige SofTex' },
          { label: 'Interior, Limited', value: 'Light grey SofTex' },
          { label: 'Interior, GR SPORT', value: 'Brin Naub synthetic suede and SofTex sport seats' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Toyota’s own 2026 release gives two different combined mpg figures for the front-wheel-drive hybrid, so the per-grade table is the one used here.',
          'Per-grade electric-only MPGe figures for all four plug-in grades are not consistent across Toyota’s own materials, so they are not listed.',
          'The SE hybrid’s all-wheel-drive starting MSRP is not published on the toyota.com pages that render, so it is not listed here.',
          'The Woodland and the two GR SPORT models are all-wheel drive only.',
          'The mpg figures are Toyota’s manufacturer estimates, not independently measured.',
        ],
      },
    ],
  },

  'honda-crv-2026': {
    slug: 'honda-crv-2026',
    informational: true,
    displayName: '2026 Honda CR-V',
    status: 'available',
    product: {
      name: '2026 Honda CR-V',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Honda',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Honda CR-V specs and trims',
      secondaryKeywords: [
        'Honda CR-V hybrid specs',
        'CR-V TrailSport',
        'CR-V cargo space',
      ],
      description:
        'Honda’s compact SUV, sold in the US with a 1.5-litre turbo petrol engine or a two-motor hybrid, front- or all-wheel drive, and a new TrailSport Hybrid grade.',
      features: [
        'Seven trims: LX, EX, EX-L, Sport Hybrid, TrailSport Hybrid, Sport-L Hybrid and Sport Touring Hybrid',
        '1.5-litre turbo with 190 hp, or a two-motor hybrid with 204 hp',
        '40 mpg combined in the front-wheel-drive Sport Hybrid and Sport-L Hybrid, per Honda',
        'New for 2026: a TrailSport Hybrid with all-terrain tyres and standard all-wheel drive',
        'Up to 76.5 cubic feet of cargo space behind the first row in the petrol models',
      ],
    },
    specSource:
      'Honda’s 2026 CR-V pricing and EPA release and its 2026 CR-V specifications and features release on hondanews.com, together with the 2026 CR-V pages on automobiles.honda.com, read on November 24, 2026',
    metaTitle: '2026 Honda CR-V Specs, Trims and Cargo Space',
    metaDescription:
      '2026 Honda CR-V specs for every petrol and hybrid trim: engine output, combined mpg, passenger and cargo volume, drivetrains and TrailSport equipment.',
    images: [
      '/product-images/2026-honda-crv-platinum-white-front-three-quarter.webp',
      '/product-images/2026-honda-crv-silver-rear-three-quarter.webp',
      '/product-images/2026-honda-crv-side-profile-studio.webp',
      '/product-images/2026-honda-crv-dashboard-touchscreen.webp',
      '/product-images/2026-honda-crv-black-leather-front-seats.webp',
      '/product-images/2026-honda-crv-trailsport-orange-seats.webp',
    ],
    imageAlts: [
      'Honda CR-V in Platinum White Pearl, front three-quarter studio view',
      'Honda CR-V in silver from the rear, showing the tailgate and light clusters',
      'Honda CR-V side profile in grey-blue on a plain studio background',
      'Honda CR-V dashboard with a freestanding touchscreen and black trim',
      'Honda CR-V front seats in black leather with red contrast stitching',
      'Honda CR-V TrailSport seats in orange leather with the TrailSport logo',
    ],
    highlights: [
      { label: 'Trims', value: '7' },
      { label: 'Turbo petrol', value: '190 hp' },
      { label: 'Hybrid', value: '204 hp' },
      { label: 'Best combined', value: '40 mpg' },
      { label: 'Max cargo', value: '76.5 cu ft' },
    ],
    variants: [
      {
        label: 'Trim',
        options: [
          { label: 'LX (2WD)', note: '1.5-litre turbo, front-wheel drive' },
          { label: 'LX (AWD)', note: '1.5-litre turbo, all-wheel drive' },
          { label: 'EX (2WD)', note: '1.5-litre turbo, front-wheel drive, moonroof' },
          { label: 'EX (AWD)', note: '1.5-litre turbo, all-wheel drive, moonroof' },
          { label: 'EX-L (2WD)', note: '1.5-litre turbo, leather-trimmed seats, power tailgate' },
          { label: 'EX-L (AWD)', note: '1.5-litre turbo, all-wheel drive, leather-trimmed seats' },
          { label: 'Sport Hybrid (2WD)', note: 'Two-motor hybrid, front-wheel drive' },
          { label: 'Sport Hybrid (AWD)', note: 'Two-motor hybrid, all-wheel drive' },
          { label: 'TrailSport Hybrid (AWD)', note: 'Hybrid, all-wheel drive only, all-terrain tyres' },
          { label: 'Sport-L Hybrid (2WD)', note: 'Hybrid, leather-trimmed seats, front-wheel drive' },
          { label: 'Sport-L Hybrid (AWD)', note: 'Hybrid, leather-trimmed seats, all-wheel drive' },
          { label: 'Sport Touring Hybrid (AWD)', note: 'Hybrid, Bose audio, Google built-in, all-wheel drive' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'Honda Newsroom 2026 CR-V pricing release, read November 24, 2026',
      note: 'Prices may change; check the manufacturer or a dealer. Honda’s MSRPs exclude its destination charge — Honda lists $1,450 for the 2026 CR-V — as well as taxes, registration and options.',
      modelPrices: {
        'LX (2WD)': {
          label: '2026 CR-V LX, 2WD',
          amount: '$30,920',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, front-wheel drive',
        },
        'LX (AWD)': {
          label: '2026 CR-V LX, all-wheel drive',
          amount: '$32,420',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, all-wheel drive',
        },
        'EX (2WD)': {
          label: '2026 CR-V EX, 2WD',
          amount: '$33,150',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, moonroof',
        },
        'EX (AWD)': {
          label: '2026 CR-V EX, all-wheel drive',
          amount: '$34,650',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, moonroof, all-wheel drive',
        },
        'EX-L (2WD)': {
          label: '2026 CR-V EX-L, 2WD',
          amount: '$35,400',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, leather-trimmed seats',
        },
        'EX-L (AWD)': {
          label: '2026 CR-V EX-L, all-wheel drive',
          amount: '$36,900',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: '1.5-litre turbo, leather-trimmed seats, all-wheel drive',
        },
        'Sport Hybrid (2WD)': {
          label: '2026 CR-V Sport Hybrid, 2WD',
          amount: '$35,630',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'Two-motor hybrid, front-wheel drive',
        },
        'Sport Hybrid (AWD)': {
          label: '2026 CR-V Sport Hybrid, all-wheel drive',
          amount: '$37,130',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'Two-motor hybrid, all-wheel drive',
        },
        'TrailSport Hybrid (AWD)': {
          label: '2026 CR-V TrailSport Hybrid',
          amount: '$38,800',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'All-wheel drive only, all-terrain tyres',
        },
        'Sport-L Hybrid (2WD)': {
          label: '2026 CR-V Sport-L Hybrid, 2WD',
          amount: '$38,725',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'Hybrid with leather-trimmed seats',
        },
        'Sport-L Hybrid (AWD)': {
          label: '2026 CR-V Sport-L Hybrid, all-wheel drive',
          amount: '$40,225',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'Hybrid with leather-trimmed seats, all-wheel drive',
        },
        'Sport Touring Hybrid (AWD)': {
          label: '2026 CR-V Sport Touring Hybrid',
          amount: '$42,550',
          asOf: '2026-11-24',
          source: 'Honda 2026 CR-V pricing release, read November 24, 2026',
          note: 'Top trim, all-wheel drive only',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat compact SUV' },
      { label: 'Turbo petrol engine', value: '1.5-litre four-cylinder, 190 hp and 179 lb-ft' },
      { label: 'Hybrid system', value: '2.0-litre Atkinson-cycle four-cylinder with two motors, 204 hp total and 247 lb-ft' },
      { label: 'Transmission', value: 'CVT on petrol models, electronic CVT on hybrids' },
      { label: 'Drive', value: 'Front-wheel drive (listed as 2WD) or all-wheel drive' },
      { label: 'Combined mpg', value: '30 mpg (petrol 2WD), 29 (petrol AWD), 40 (hybrid 2WD), 37 (hybrid AWD)' },
      { label: 'Cargo, petrol models', value: '39.3 cu ft behind the second row, 76.5 cu ft behind the first' },
      { label: 'Passenger volume', value: '103.5 cu ft, or 106.0 cu ft in the LX' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Honda' },
      { label: 'Model', value: 'CR-V' },
      { label: 'Model year', value: '2026' },
      { label: 'Length', value: '184.8 in' },
      { label: 'Width', value: '73.5 in' },
      { label: 'Height', value: '66.2 in with 2WD, 66.5 in with all-wheel drive' },
      { label: 'Wheelbase', value: '106.3 in' },
      { label: 'Seating', value: 'Five' },
    ],
    specs: [
      {
        group: 'Powertrains',
        rows: [
          { label: '1.5-litre turbo', value: '190 hp at 6,000 rpm, 179 lb-ft from 1,700 to 5,000 rpm, CVT' },
          { label: 'Hybrid', value: '204 hp total system output, 145 hp petrol engine and 181 hp traction motor, 247 lb-ft' },
          { label: 'Drive', value: 'Front-wheel drive on 2WD models, or all-wheel drive' },
          { label: 'All-wheel-drive only', value: 'TrailSport Hybrid and Sport Touring Hybrid' },
          { label: 'Towing', value: 'Honda does not publish a towing rating for the 2026 CR-V, so none is listed here' },
        ],
      },
      {
        group: 'Economy',
        rows: [
          { label: 'LX, EX and EX-L, 2WD', value: '30 mpg combined' },
          { label: 'LX, EX and EX-L, all-wheel drive', value: '29 mpg combined' },
          { label: 'Sport Hybrid and Sport-L Hybrid, 2WD', value: '40 mpg combined' },
          { label: 'Sport Hybrid and Sport-L Hybrid, all-wheel drive', value: '37 mpg combined' },
          { label: 'TrailSport Hybrid', value: '35 mpg combined' },
          { label: 'Sport Touring Hybrid', value: '37 mpg combined' },
        ],
      },
      {
        group: 'Dimensions, cargo and seating',
        rows: [
          { label: 'Length', value: '184.8 in' },
          { label: 'Width', value: '73.5 in' },
          { label: 'Height', value: '66.2 in (2WD), 66.5 in (all-wheel drive)' },
          { label: 'Wheelbase', value: '106.3 in' },
          { label: 'Cargo behind the second row, petrol', value: '39.3 cu ft' },
          { label: 'Cargo behind the first row, petrol', value: '76.5 cu ft' },
          { label: 'Cargo behind the second row, hybrid', value: '36.3 cu ft' },
          { label: 'Cargo behind the first row, hybrid', value: '71.8 cu ft' },
          { label: 'Passenger volume', value: '106.0 cu ft (LX), 103.5 cu ft (other trims)' },
        ],
      },
      {
        group: 'Equipment by trim',
        rows: [
          { label: 'LX', value: 'Cloth seats, 7-inch driver display, dual-zone climate, Honda Sensing' },
          { label: 'EX', value: 'Moonroof, heated front seats, larger touchscreen' },
          { label: 'EX-L', value: 'Leather-trimmed seats, power tailgate, memory driver’s seat' },
          { label: 'Sport Hybrid', value: 'Cloth seats with orange stitching, 18-inch wheels, moonroof' },
          { label: 'TrailSport Hybrid', value: 'All-terrain tyres on 18-inch wheels, all-wheel drive, heated seats and steering wheel, 10.2-inch digital display, power tailgate' },
          { label: 'Sport-L Hybrid', value: 'Leather-trimmed seats, moonroof, power tailgate' },
          { label: 'Sport Touring Hybrid', value: '12-speaker Bose audio, Google built-in, hands-free power tailgate' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          { label: 'Paint', value: 'Solar Silver Metallic, Crystal Black Pearl, Meteorite Gray Metallic, Canyon River Blue Metallic, Platinum White Pearl, Ash Green Metallic, Urban Gray Pearl and Radiant Red Metallic' },
          { label: 'Trim-specific paint', value: 'Ash Green Metallic is listed for the TrailSport Hybrid only' },
          { label: 'Interior colours', value: 'Black, Gray, Sport Black and Sport Gray, depending on trim and exterior colour' },
          { label: 'Materials', value: 'Cloth on LX, EX and Sport Hybrid; leather-trimmed seats on EX-L, Sport-L Hybrid and Sport Touring Hybrid' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Honda lists the two-wheel-drive versions as 2WD; that is a front-wheel-drive layout, as Honda’s own specifications state.',
          'Hybrid models give up cargo space: 36.3 cu ft behind the second row instead of 39.3, and 34.7 cu ft in the Sport Touring Hybrid.',
          'Ash Green Metallic is a TrailSport-only colour, and not every colour is offered on every trim.',
          'The TrailSport and Sport Touring are all-wheel drive only.',
          'Honda does not publish a towing rating for this model on the pages checked, so this page lists none.',
        ],
      },
    ],
  },

  'chevrolet-silverado-1500-2026': {
    slug: 'chevrolet-silverado-1500-2026',
    informational: true,
    displayName: '2026 Chevrolet Silverado 1500',
    status: 'available',
    product: {
      name: '2026 Chevrolet Silverado 1500',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Chevrolet',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Chevrolet Silverado 1500 specs and trims',
      secondaryKeywords: [
        'Silverado 1500 towing capacity',
        'Silverado 1500 engines',
        'Silverado ZR2 specs',
      ],
      description:
        'Chevrolet’s full-size pickup, sold in the US in nine trims from the WT work truck to the off-road ZR2, with four engines and rear- or four-wheel drive.',
      features: [
        'Nine trims, from the WT to the ZR2',
        '2.7L turbo four, 5.3L V8, 6.2L V8 and 3.0L Duramax diesel',
        'Up to 13,300 lb of trailering on properly equipped models',
        'Up to 2,260 lb of payload',
        'Durabed cargo box with 89.1 cu ft of volume',
      ],
    },
    specSource:
      'Chevrolet’s own 2026 Silverado 1500 model, trim and destination-freight pages, read on November 24, 2026',
    metaTitle: '2026 Silverado 1500 Trims, Engines and Towing',
    metaDescription:
      '2026 Chevrolet Silverado 1500 specs by trim, from the WT work truck to the ZR2: engines, towing, payload, bed sizes and what each of the nine trims adds.',
    images: [
      '/product-images/2026-chevrolet-silverado-white-zr2-front-three-quarter.webp',
      '/product-images/2026-chevrolet-silverado-white-rear-three-quarter.webp',
      '/product-images/2026-chevrolet-silverado-cabin-dual-screen.webp',
      '/product-images/2026-chevrolet-silverado-black-leather-seats.webp',
    ],
    // Every file in the owner's Silverado folder is published (2026-11-24).
    imageAlts: [
      'White Chevrolet Silverado ZR2 pickup on a gravel lot, front three-quarter view',
      'White Chevrolet Silverado 4x4 from the rear, SILVERADO lettering on the tailgate',
      'Chevrolet Silverado cabin with a wide digital cluster and centre touchscreen',
      'Black quilted leather front seats and wood-look console trim in a Chevrolet Silverado',
    ],
    highlights: [
      { label: 'Drive', value: '4x2 or 4x4' },
      { label: 'Max trailering', value: '13,300 lb' },
      { label: 'Max payload', value: '2,260 lb' },
      { label: 'Durabed', value: '89.1 cu ft' },
      { label: 'Trims', value: 'Nine' },
    ],
    variants: [
      {
        label: 'Trim',
        options: [
          { label: 'WT', note: 'Work truck, 2.7L turbo' },
          { label: 'Custom', note: '2.7L turbo' },
          { label: 'LT', note: '2.7L turbo or 5.3L V8' },
          { label: 'RST', note: '2.7L turbo or 5.3L V8' },
          { label: 'Custom Trail Boss', note: 'Lifted off-road Custom' },
          { label: 'LTZ', note: '5.3L V8, leather' },
          { label: 'LT Trail Boss', note: '5.3L V8, off-road package' },
          { label: 'High Country', note: '5.3L V8, 6.2L available' },
          { label: 'ZR2', note: '6.2L V8, off-road flagship' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'chevrolet.com 2026 Silverado 1500 pages, read November 24, 2026',
      note: 'Chevrolet’s starting MSRPs, before its $2,795 destination freight charge, taxes and dealer fees. Four-wheel drive and options add to every figure. Chevrolet’s commercial Silverado page lists the WT at $37,200 where its consumer page lists $36,900, so confirm the figure for the exact truck.',
      modelPrices: {
        WT: {
          label: '2026 Silverado 1500 WT',
          amount: '$36,900',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: 'Work-truck trim with the 2.7L turbo',
        },
        Custom: {
          label: '2026 Silverado 1500 Custom',
          amount: '$42,400',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '2.7L turbo',
        },
        LT: {
          label: '2026 Silverado 1500 LT',
          amount: '$47,900',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '2.7L turbo or 5.3L V8',
        },
        RST: {
          label: '2026 Silverado 1500 RST',
          amount: '$51,300',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '2.7L turbo or 5.3L V8',
        },
        'Custom Trail Boss': {
          label: '2026 Silverado 1500 Custom Trail Boss',
          amount: '$52,900',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: 'Lifted off-road Custom',
        },
        LTZ: {
          label: '2026 Silverado 1500 LTZ',
          amount: '$58,000',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '5.3L V8 with leather',
        },
        'LT Trail Boss': {
          label: '2026 Silverado 1500 LT Trail Boss',
          amount: '$59,700',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '5.3L V8 with the off-road package',
        },
        'High Country': {
          label: '2026 Silverado 1500 High Country',
          amount: '$62,900',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '5.3L V8, with the 6.2L V8 available',
        },
        ZR2: {
          label: '2026 Silverado 1500 ZR2',
          amount: '$71,800',
          asOf: '2026-11-24',
          source: 'chevrolet.com 2026 Silverado 1500 page, read November 24, 2026',
          note: '6.2L V8 and the off-road flagship equipment',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Full-size pickup in Regular, Double or Crew cab' },
      { label: 'Drive', value: 'Rear-wheel drive or four-wheel drive, depending on trim' },
      { label: 'Engines', value: '2.7L turbo four, 5.3L V8, 6.2L V8, 3.0L Duramax diesel' },
      {
        label: 'Transmission',
        value: '8-speed automatic with the 2.7L; 10-speed automatic with the V8s and the diesel',
      },
      { label: 'Max trailering', value: '13,300 lb on properly equipped models' },
      { label: 'Max payload', value: '2,260 lb' },
      { label: 'Durabed volume', value: '89.1 cu ft' },
      { label: 'Seating', value: 'Three in the Regular cab, up to six in the Crew cab' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Chevrolet' },
      { label: 'Model', value: 'Silverado 1500' },
      { label: 'Cab styles', value: 'Regular, Double and Crew' },
      { label: 'Bed lengths', value: '5 ft 10 in and 6 ft 6 in' },
      {
        label: 'Paint',
        value: 'Chevrolet publishes paint per configuration; its build tool lists White Sands, Summit White, Red Hot, Black, Sterling Gray Metallic and Riptide Blue Metallic for the Custom',
      },
      {
        label: 'Interior',
        value: 'Cloth on the work trims, leather on LTZ and above, with open-pore wood trim on the High Country',
      },
    ],
    specs: [
      {
        group: 'Powertrain and performance',
        rows: [
          { label: '2.7L turbo four', value: '310 hp, 430 lb-ft' },
          { label: '5.3L V8', value: '355 hp, 383 lb-ft' },
          { label: '6.2L V8', value: '420 hp, 460 lb-ft' },
          { label: '3.0L Duramax diesel', value: '305 hp, 495 lb-ft' },
          {
            label: 'Transmission',
            value: '8-speed automatic with the 2.7L; 10-speed automatic with the V8s and the diesel',
          },
          { label: 'Drive', value: 'Rear-wheel drive or four-wheel drive' },
        ],
      },
      {
        group: 'Towing, payload and the bed',
        rows: [
          {
            label: 'Max trailering',
            value: '13,300 lb, with the Max Trailering package on a properly equipped truck',
          },
          { label: 'Max payload', value: '2,260 lb' },
          { label: 'Durabed volume', value: '89.1 cu ft' },
          { label: 'Bed lengths', value: '5 ft 10 in and 6 ft 6 in' },
        ],
      },
      {
        group: 'Engines by trim',
        rows: [
          { label: 'WT, Custom, LT and RST', value: '2.7L turbo standard' },
          { label: 'LT and above', value: '5.3L V8 available' },
          { label: 'LTZ, LT Trail Boss and High Country', value: '5.3L V8 standard' },
          { label: 'High Country', value: '6.2L V8 available' },
          { label: 'ZR2', value: '6.2L V8 standard' },
          { label: '3.0L Duramax diesel', value: 'Optional on most trims from the LT upwards' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          {
            label: 'Paint, as listed for the Custom',
            value: 'White Sands, Summit White, Red Hot, Black, Sterling Gray Metallic and Riptide Blue Metallic',
          },
          { label: 'Other colours', value: 'Chevrolet lists paint per configuration rather than as one model-wide list, so other trims show a different set' },
          { label: 'Interior', value: 'Cloth on the work trims, leather on LTZ and above, open-pore wood trim on the High Country' },
          { label: 'Seating', value: 'Front bench or bucket seats; up to six in the Crew cab' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Every figure here is a starting MSRP before Chevrolet’s destination freight charge, and options and four-wheel drive add to it.',
          'Chevrolet’s published starting prices are two-wheel-drive figures: it does not list a separate 4x4 starting MSRP for the WT or any other trim, so no four-wheel-drive price appears on this page.',
          'Chevrolet’s own pages disagree on the WT starting figure: its consumer page and its commercial page list different numbers for the same model year.',
          'Chevrolet does not publish a single consolidated paint list, so the colours above are the ones its build tool shows for the Custom.',
          'The 6.2L V8 and the ZR2’s off-road hardware are not offered on the cheaper trims.',
          'Every output and rating is Chevrolet’s own published figure; this page is not a road test.',
        ],
      },
    ],
  },

  'toyota-camry-2026': {
    slug: 'toyota-camry-2026',
    informational: true,
    displayName: '2026 Toyota Camry',
    status: 'available',
    product: {
      name: '2026 Toyota Camry',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Toyota',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Toyota Camry trims and hybrid specs',
      secondaryKeywords: [
        'Toyota Camry fuel economy',
        'Camry LE vs SE',
        'Camry all-wheel drive',
      ],
      description:
        'Toyota’s mid-size sedan, sold in the US as a hybrid only, in five grades from the LE to the XSE with front- or all-wheel drive.',
      features: [
        'Hybrid-only line-up with a 2.5L engine and two electric motors',
        '225 hp net combined with front-wheel drive, 232 hp with all-wheel drive',
        'Up to 51 mpg combined in the LE',
        'Electronic on-demand all-wheel drive available on every grade',
        'Toyota Safety Sense 3.0 standard across the range',
      ],
    },
    specSource:
      'Toyota’s own 2026 Camry trims, performance and comparison pages, read on November 24, 2026',
    metaTitle: '2026 Toyota Camry Trims, Hybrid MPG and AWD',
    metaDescription:
      '2026 Toyota Camry specs by grade: hybrid power, combined mpg for LE, SE, Nightshade, XLE and XSE, what each grade adds and how all-wheel drive changes it.',
    images: [
      '/product-images/2026-toyota-camry-silver-front-three-quarter.webp',
      '/product-images/2026-toyota-camry-white-rear-three-quarter.webp',
      '/product-images/2026-toyota-camry-red-night-street-rear.webp',
      '/product-images/2026-toyota-camry-red-leather-cabin.webp',
      '/product-images/2026-toyota-camry-black-rear-bench.webp',
      '/product-images/2026-toyota-camry-red-rear-seats-glass-roof.webp',
    ],
    // Every file in the owner's Camry folder is published (2026-11-24).
    imageAlts: [
      'Silver Toyota Camry sedan on a concrete lot, front three-quarter view',
      'White Toyota Camry sedan from the rear, CAMRY lettering on the boot lid',
      'Red Toyota Camry at night on a city street, rear three-quarter view',
      'Toyota Camry cabin with red leather seats and a large centre touchscreen',
      'Black leather rear bench seat in a Toyota Camry',
      'Red leather rear seats and a panoramic glass roof in a Toyota Camry',
    ],
    highlights: [
      { label: 'Drive', value: 'FWD or AWD' },
      { label: 'Power', value: '225 hp' },
      { label: 'Best combined', value: '51 mpg' },
      { label: 'Seats', value: 'Five' },
      { label: 'Grades', value: 'Five' },
    ],
    variants: [
      {
        label: 'Grade',
        options: [
          { label: 'LE', note: 'Cloth seats, 51 mpg combined' },
          { label: 'LE AWD', note: 'Cloth seats, all-wheel drive, 50 mpg combined' },
          { label: 'SE', note: 'Sport suspension, SofTex seats' },
          { label: 'SE AWD', note: 'Sport suspension, all-wheel drive' },
          { label: 'Nightshade', note: 'Blacked-out trim' },
          { label: 'Nightshade AWD', note: 'Blacked-out trim, all-wheel drive' },
          { label: 'XLE', note: 'Leather seats, larger display' },
          { label: 'XLE AWD', note: 'Leather seats, all-wheel drive' },
          { label: 'XSE', note: 'Sport finish, two-tone roof option' },
          { label: 'XSE AWD', note: 'Sport finish, all-wheel drive, 43 mpg combined' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by grade',
      asOf: '2026-11-24',
      source: 'toyota.com 2026 Camry trims and comparison pages, read November 24, 2026',
      note: 'Toyota’s starting MSRPs, before its $1,295 delivery, processing and handling fee, tax and dealer fees. All-wheel drive is an option on every grade, and Toyota’s own BuyAToyota model list publishes a base MSRP for each all-wheel-drive grade: those are the rows marked AWD here.',
      modelPrices: {
        LE: {
          label: '2026 Camry LE',
          amount: '$29,600',
          asOf: '2026-11-24',
          source: 'toyota.com 2026 Camry trims page, read November 24, 2026',
          note: 'Cloth seats, 51 mpg combined',
        },
        SE: {
          label: '2026 Camry SE',
          amount: '$32,100',
          asOf: '2026-11-24',
          source: 'toyota.com 2026 Camry trims page, read November 24, 2026',
          note: 'Sport-tuned suspension, SofTex seats',
        },
        Nightshade: {
          label: '2026 Camry Nightshade',
          amount: '$33,100',
          asOf: '2026-11-24',
          source: 'toyota.com 2026 Camry trims page, read November 24, 2026',
          note: 'SE-based with blackout trim',
        },
        XLE: {
          label: '2026 Camry XLE',
          amount: '$34,800',
          asOf: '2026-11-24',
          source: 'toyota.com 2026 Camry trims page, read November 24, 2026',
          note: 'Leather seats and the larger display',
        },
        XSE: {
          label: '2026 Camry XSE',
          amount: '$36,000',
          asOf: '2026-11-24',
          source: 'toyota.com 2026 Camry trims page, read November 24, 2026',
          note: 'Sport finish with the two-tone roof option',
        },
        'LE AWD': {
          label: '2026 Camry LE, all-wheel drive',
          amount: '$31,125',
          asOf: '2026-11-25',
          source: 'BuyAToyota.com 2026 Camry model list, read November 25, 2026',
          note: 'Cloth seats, electronic on-demand all-wheel drive',
        },
        'SE AWD': {
          label: '2026 Camry SE, all-wheel drive',
          amount: '$33,625',
          asOf: '2026-11-25',
          source: 'BuyAToyota.com 2026 Camry model list, read November 25, 2026',
          note: 'Sport-tuned suspension, all-wheel drive',
        },
        'Nightshade AWD': {
          label: '2026 Camry Nightshade, all-wheel drive',
          amount: '$34,625',
          asOf: '2026-11-25',
          source: 'BuyAToyota.com 2026 Camry model list, read November 25, 2026',
          note: 'SE-based with blackout trim, all-wheel drive',
        },
        'XLE AWD': {
          label: '2026 Camry XLE, all-wheel drive',
          amount: '$36,325',
          asOf: '2026-11-25',
          source: 'BuyAToyota.com 2026 Camry model list, read November 25, 2026',
          note: 'Leather seats, larger display, all-wheel drive',
        },
        'XSE AWD': {
          label: '2026 Camry XSE, all-wheel drive',
          amount: '$37,525',
          asOf: '2026-11-25',
          source: 'BuyAToyota.com 2026 Camry model list, read November 25, 2026',
          note: 'Sport finish, all-wheel drive',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Mid-size four-door sedan' },
      { label: 'Drive', value: 'Front-wheel drive, or electronic on-demand all-wheel drive' },
      { label: 'Engine', value: '2.5L four-cylinder hybrid with two electric motors' },
      { label: 'Net combined power', value: '225 hp with front-wheel drive, 232 hp with all-wheel drive' },
      { label: 'Transmission', value: 'Electronically controlled continuously variable transmission' },
      { label: 'Combined economy', value: '51 mpg (LE), 46 mpg (SE, Nightshade, XLE and XSE)' },
      { label: 'Seating', value: 'Five' },
      { label: 'Driver assistance', value: 'Toyota Safety Sense 3.0 standard' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Toyota' },
      { label: 'Model', value: 'Camry' },
      { label: 'Grades', value: 'LE, SE, Nightshade, XLE and XSE' },
      { label: 'Paint', value: 'Ten exterior colours; the XSE adds a two-tone option with a black roof' },
      {
        label: 'Interior',
        value: 'Cloth on the LE, SofTex on the SE and Nightshade, leather-trimmed on the XLE and XSE',
      },
      { label: 'Assembly', value: 'Not stated on the pages used here' },
    ],
    specs: [
      {
        group: 'Powertrain and performance',
        rows: [
          { label: 'Engine', value: '2.5L four-cylinder with two electric motors' },
          { label: 'Net combined power', value: '225 hp (front-wheel drive), 232 hp (all-wheel drive)' },
          { label: 'Transmission', value: 'Electronically controlled continuously variable transmission' },
          { label: 'Drive', value: 'Front-wheel drive; electronic on-demand all-wheel drive available on every grade' },
          { label: 'Fuel', value: 'Regular unleaded' },
        ],
      },
      {
        group: 'Economy',
        rows: [
          { label: 'LE, front-wheel drive', value: '52 city / 49 highway / 51 combined mpg' },
          { label: 'LE, all-wheel drive', value: '50 city / 49 highway / 50 combined mpg' },
          { label: 'SE, Nightshade and XLE, front-wheel drive', value: '47 / 45 / 46 mpg' },
          { label: 'SE, Nightshade and XLE, all-wheel drive', value: '46 / 46 / 46 mpg' },
          { label: 'XSE, front-wheel drive', value: '47 / 45 / 46 mpg' },
          { label: 'XSE, all-wheel drive', value: '43 / 43 / 43 mpg' },
        ],
      },
      {
        group: 'Equipment by grade',
        rows: [
          { label: 'LE', value: '8-inch touchscreen, cloth seats, 16-inch wheels' },
          { label: 'SE', value: 'Sport-tuned suspension, SofTex seats, 18-inch wheels' },
          { label: 'Nightshade', value: 'SE equipment with blacked-out exterior trim and wheels' },
          { label: 'XLE', value: '12.3-inch touchscreen, leather-trimmed seats, heated and ventilated front seats' },
          { label: 'XSE', value: 'XLE equipment with a sport finish and the two-tone roof option' },
          { label: 'Across the range', value: 'Toyota Safety Sense 3.0, blind spot monitoring and rear cross-traffic alert' },
        ],
      },
      {
        group: 'Paint and interior',
        rows: [
          { label: 'Paint', value: 'Ten colours, including Ocean Gem, Wind Chill Pearl, Heavy Metal and Supersonic Red' },
          { label: 'Two-tone', value: 'XSE only, pairing a black roof with Ocean Gem, Wind Chill Pearl, Heavy Metal or Supersonic Red' },
          { label: 'Interior', value: 'Black or Boulder cloth on the LE; black SofTex on the SE and Nightshade' },
          { label: 'Interior, XLE and XSE', value: 'Leather-trimmed, with a black-and-blue or Cockpit Red finish on the XSE' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'There is no petrol-only Camry for 2026 in the US: every grade is the hybrid.',
          'Prices exclude Toyota’s delivery, processing and handling fee, and all-wheel drive adds cost on top.',
          'Toyota publishes an all-wheel-drive base MSRP for every grade on its BuyAToyota model list, even though its trim page lists only the front-wheel-drive grades.',
          'All-wheel drive is kinder to the economy of the SE, Nightshade and XLE than to the XSE: 46 mpg combined against 43.',
          'The XSE is the only grade with the two-tone roof, and not every colour offers it.',
          'Every figure is Toyota’s own published rating; this page is not a road test.',
        ],
      },
    ],
  },

  'hyundai-tucson-2026': {
    slug: 'hyundai-tucson-2026',
    informational: true,
    displayName: '2026 Hyundai Tucson',
    status: 'available',
    product: {
      name: '2026 Hyundai Tucson',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Hyundai',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Hyundai Tucson trims and hybrid specs',
      secondaryKeywords: [
        'Tucson hybrid fuel economy',
        'Tucson SEL vs SEL Plus',
        'Tucson HTRAC all-wheel drive',
      ],
      description:
        'Hyundai’s compact SUV, sold in the US with a 2.5L petrol engine or a 231 hp hybrid, in front- or all-wheel drive across six petrol and five hybrid trims.',
      features: [
        '2.5L petrol engine with 187 hp, or a 1.6L turbo hybrid with 231 hp',
        '28 mpg combined in the front-wheel-drive petrol Tucson, 38 in the hybrid SE',
        'Six petrol trims and five hybrid trims',
        'HTRAC all-wheel drive optional on most petrol and hybrid trims, standard on the top three hybrids',
        '38.7 cu ft of cargo behind the rear seats in petrol models',
      ],
    },
    specSource:
      'Hyundai’s own 2026 Tucson and Tucson Hybrid pages and comparison tables, plus fueleconomy.gov’s 2026 Tucson records, read on November 24, 2026',
    metaTitle: '2026 Hyundai Tucson Trims, Hybrid Specs and MPG',
    metaDescription:
      '2026 Hyundai Tucson specs: petrol and hybrid trims, output, combined mpg, front- and all-wheel drive, plus what each trim adds and how the hybrid differs.',
    images: [
      '/product-images/2026-hyundai-tucson-grey-side-profile.webp',
      '/product-images/2026-hyundai-tucson-white-rear-three-quarter.webp',
      '/product-images/2026-hyundai-tucson-blue-rear-close-up.webp',
      '/product-images/2026-hyundai-tucson-light-grey-cabin.webp',
      '/product-images/2026-hyundai-tucson-dealer-front-three-quarter.webp',
      '/product-images/2026-hyundai-tucson-earlier-cabin-beige.webp',
    ],
    // Every file in the owner's Tucson folder is published (2026-11-24). The
    // last two show a Tucson of the earlier front-end design, so their alt text
    // describes that design instead of the facelifted car.
    imageAlts: [
      'Grey Hyundai Tucson side profile against a white studio background',
      'White Hyundai Tucson from the rear, connected tail lights and Tucson lettering',
      'Rear of a dark blue Hyundai Tucson parked in the desert, light bar across the tailgate',
      'Hyundai Tucson cabin with light grey leather and twin widescreen displays',
      'Dark grey Hyundai Tucson at a dealership, earlier grille with vertical LED daytime running lights',
      'Earlier Hyundai Tucson cabin with a free-standing touchscreen and beige seats',
    ],
    highlights: [
      { label: 'Powertrains', value: 'Petrol or hybrid' },
      { label: 'Hybrid power', value: '231 hp' },
      { label: 'Best combined', value: '38 mpg' },
      { label: 'Drive', value: 'FWD or HTRAC AWD' },
      { label: 'Trims', value: 'Eleven' },
    ],
    variants: [
      {
        label: 'Trim and drive',
        options: [
          { label: 'SE', note: 'Petrol, front-wheel drive, 28 mpg combined' },
          { label: 'SE AWD', note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined' },
          { label: 'SEL', note: 'Petrol, 28 mpg combined' },
          { label: 'SEL AWD', note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined' },
          { label: 'SEL Plus', note: 'Petrol, 28 mpg combined' },
          { label: 'SEL Plus AWD', note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined' },
          { label: 'XRT', note: 'Petrol, off-road styling' },
          { label: 'XRT AWD', note: 'Petrol, off-road styling, HTRAC all-wheel drive' },
          { label: 'SEL Premium', note: 'Petrol, 28 mpg combined' },
          { label: 'SEL Premium AWD', note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined' },
          { label: 'Limited', note: 'Petrol, top trim' },
          { label: 'Limited AWD', note: 'Petrol, top trim, HTRAC all-wheel drive' },
          { label: 'Hybrid SE', note: 'Hybrid, front-wheel drive, 38 mpg combined' },
          { label: 'Hybrid SE AWD', note: 'Hybrid, HTRAC all-wheel drive, 38 mpg combined' },
          { label: 'Hybrid SEL', note: 'Hybrid, 38 mpg combined' },
          { label: 'Hybrid SEL AWD', note: 'Hybrid, HTRAC all-wheel drive, 38 mpg combined' },
          { label: 'Hybrid SEL Convenience', note: 'Hybrid, all-wheel drive, 36 mpg combined' },
          { label: 'Hybrid Limited', note: 'Hybrid, all-wheel drive, 36 mpg combined' },
          { label: 'Hybrid Night', note: 'Hybrid, all-wheel drive, black trim' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'hyundaiusa.com 2026 Tucson and Tucson Hybrid comparison pages, read November 24, 2026',
      note: 'Hyundai’s starting MSRPs before freight, tax, title and licence fees; Hyundai says freight varies by dealer. HTRAC all-wheel drive adds $1,500 to the petrol trims and to the hybrid SE and SEL, and the all-wheel-drive figures here come from Hyundai’s own 2026 Tucson pricing sheet, effective July 29, 2026.',
      modelPrices: {
        SE: {
          label: '2026 Tucson SE',
          amount: '$29,700',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, front-wheel drive, 28 mpg combined',
        },
        SEL: {
          label: '2026 Tucson SEL',
          amount: '$31,050',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, 28 mpg combined',
        },
        'SEL Plus': {
          label: '2026 Tucson SEL Plus',
          amount: '$31,550',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, 28 mpg combined',
        },
        XRT: {
          label: '2026 Tucson XRT',
          amount: '$33,725',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, off-road styling',
        },
        'SEL Premium': {
          label: '2026 Tucson SEL Premium',
          amount: '$34,050',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, 28 mpg combined',
        },
        Limited: {
          label: '2026 Tucson Limited',
          amount: '$39,675',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson comparison page, read November 24, 2026',
          note: 'Petrol, top trim',
        },
        'Hybrid SE': {
          label: '2026 Tucson Hybrid SE',
          amount: '$31,300',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson Hybrid comparison page, read November 24, 2026',
          note: 'Hybrid, front-wheel drive, 38 mpg combined',
        },
        'Hybrid SEL': {
          label: '2026 Tucson Hybrid SEL',
          amount: '$32,750',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson Hybrid comparison page, read November 24, 2026',
          note: 'Hybrid, 38 mpg combined with front-wheel drive',
        },
        'Hybrid SEL Convenience': {
          label: '2026 Tucson Hybrid SEL Convenience',
          amount: '$35,250',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson Hybrid comparison page, read November 24, 2026',
          note: 'Hybrid, all-wheel drive, 36 mpg combined',
        },
        'Hybrid Limited': {
          label: '2026 Tucson Hybrid Limited',
          amount: '$42,425',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson Hybrid comparison page, read November 24, 2026',
          note: 'Hybrid, all-wheel drive, 36 mpg combined',
        },
        'Hybrid Night': {
          label: '2026 Tucson Hybrid Night',
          amount: '$42,925',
          asOf: '2026-11-24',
          source: 'hyundaiusa.com 2026 Tucson Hybrid comparison page, read November 24, 2026',
          note: 'Hybrid, all-wheel drive, black exterior trim',
        },
        'SE AWD': {
          label: '2026 Tucson SE, HTRAC all-wheel drive',
          amount: '$31,200',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined',
        },
        'SEL AWD': {
          label: '2026 Tucson SEL, HTRAC all-wheel drive',
          amount: '$32,550',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined',
        },
        'SEL Plus AWD': {
          label: '2026 Tucson SEL Plus, HTRAC all-wheel drive',
          amount: '$33,050',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined',
        },
        'XRT AWD': {
          label: '2026 Tucson XRT, HTRAC all-wheel drive',
          amount: '$35,225',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, off-road styling, HTRAC all-wheel drive',
        },
        'SEL Premium AWD': {
          label: '2026 Tucson SEL Premium, HTRAC all-wheel drive',
          amount: '$35,550',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, HTRAC all-wheel drive, 26 mpg combined',
        },
        'Limited AWD': {
          label: '2026 Tucson Limited, HTRAC all-wheel drive',
          amount: '$41,175',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Petrol, top trim, HTRAC all-wheel drive',
        },
        'Hybrid SE AWD': {
          label: '2026 Tucson Hybrid SE, HTRAC all-wheel drive',
          amount: '$32,800',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Hybrid, HTRAC all-wheel drive, 38 mpg combined',
        },
        'Hybrid SEL AWD': {
          label: '2026 Tucson Hybrid SEL, HTRAC all-wheel drive',
          amount: '$34,250',
          asOf: '2026-11-25',
          source: 'Hyundai 2026 Tucson pricing sheet, read November 25, 2026',
          note: 'Hybrid, HTRAC all-wheel drive, 38 mpg combined',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat compact SUV' },
      { label: 'Petrol engine', value: '2.5L four-cylinder, 187 hp and 178 lb-ft' },
      { label: 'Petrol transmission', value: '8-speed automatic' },
      { label: 'Hybrid engine', value: '1.6L turbo four with an electric motor, 231 hp and 271 lb-ft combined' },
      { label: 'Hybrid transmission', value: '6-speed automatic' },
      { label: 'Drive', value: 'Front-wheel drive or HTRAC all-wheel drive' },
      { label: 'Combined economy', value: '28 mpg (petrol FWD), 26 (petrol AWD), 38 (hybrid SE and SEL FWD), 36 (other hybrids)' },
      { label: 'Cargo', value: '38.7 cu ft behind the rear seats in petrol models' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Hyundai' },
      { label: 'Model', value: 'Tucson' },
      { label: 'Petrol trims', value: 'SE, SEL, SEL Plus, XRT, SEL Premium and Limited' },
      { label: 'Hybrid trims', value: 'SE, SEL, SEL Convenience, Limited and Night' },
      {
        label: 'Hybrid all-wheel drive',
        value: 'Optional on the hybrid SE and SEL, standard on SEL Convenience, Limited and Night',
      },
      { label: 'Cargo, seats folded', value: '74.8 cu ft in petrol models' },
    ],
    specs: [
      {
        group: 'Powertrain',
        rows: [
          { label: 'Petrol engine', value: '2.5L four-cylinder, 187 hp and 178 lb-ft' },
          { label: 'Petrol transmission', value: '8-speed automatic' },
          { label: 'Hybrid engine', value: '1.6L turbo four plus a 64 kW electric motor' },
          { label: 'Hybrid system output', value: '231 hp and 271 lb-ft' },
          { label: 'Hybrid transmission', value: '6-speed automatic with paddle shifters' },
          { label: 'Hybrid battery', value: '1.49 kWh lithium-ion' },
        ],
      },
      {
        group: 'Economy and drivetrain',
        rows: [
          { label: 'Petrol, front-wheel drive', value: '25 city / 33 highway / 28 combined mpg' },
          { label: 'Petrol, HTRAC all-wheel drive', value: '24 city / 30 highway / 26 combined mpg' },
          { label: 'Hybrid SE and SEL, front-wheel drive', value: '40 city / 35 highway / 38 combined mpg' },
          { label: 'Hybrid SE, all-wheel drive', value: '38 mpg combined' },
          { label: 'Hybrid SEL Convenience, Limited and Night, all-wheel drive', value: '36 mpg combined' },
          {
            label: 'All-wheel drive',
            value: 'Optional on the petrol trims and on the hybrid SE and SEL; standard on SEL Convenience, Limited and Night. Hyundai’s 2026 Tucson pricing sheet lists a base MSRP for every all-wheel-drive trim, and those rows are in the price table above',
          },
        ],
      },
      {
        group: 'Trim ladder',
        rows: [
          { label: 'SE', value: 'Entry petrol trim, front-wheel drive standard, 28 mpg combined' },
          { label: 'SEL, SEL Plus and SEL Premium', value: 'Petrol trims between the SE and the Limited' },
          { label: 'XRT', value: 'Petrol trim with off-road styling' },
          { label: 'Limited', value: 'Top petrol trim' },
          { label: 'Hybrid SE and SEL', value: 'Front-wheel drive standard, all-wheel drive optional, 38 mpg combined' },
          { label: 'Hybrid SEL Convenience, Limited and Night', value: 'All-wheel drive standard, 36 mpg combined' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Prices are starting MSRPs before freight, tax and licence fees; Hyundai does not publish the exact freight figure, which it says varies by dealer.',
          'The hybrid SE and SEL are the only hybrids with front-wheel drive; the other three hybrids are all-wheel drive only.',
          'Hyundai calls the petrol trim above the SEL “SEL Plus” — the hybrid range uses “SEL Convenience” for a different trim, so the names are easy to mix up.',
          'The hybrid’s economy advantage is 10 mpg combined at best, not a plug-in level of saving.',
          'Every output and rating is a manufacturer or EPA figure; this page is not a road test.',
        ],
      },
    ],
  },

  'kia-sportage-2026': {
    slug: 'kia-sportage-2026',
    informational: true,
    displayName: '2026 Kia Sportage',
    status: 'available',
    product: {
      name: '2026 Kia Sportage',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Kia',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Kia Sportage trims and specs',
      secondaryKeywords: [
        'Kia Sportage fuel economy',
        'Sportage X-Line',
        'Sportage X-Pro Prestige',
      ],
      description:
        'Kia’s compact SUV, sold in the US in six trims on a 2.5L petrol engine, with front- or all-wheel drive and two all-wheel-drive-only off-road trims.',
      features: [
        '2.5L four-cylinder with 187 hp through an 8-speed automatic',
        '28 mpg combined with front-wheel drive, 26 with all-wheel drive',
        'Six trims, from the LX to the X-Pro Prestige',
        'X-Line and X-Pro Prestige are all-wheel drive only',
        'X-Pro Prestige is rated 24 mpg combined',
      ],
    },
    specSource:
      'Kia’s own 2026 Sportage comparison and X-Line specification pages, plus its X-Pro Prestige data, read on November 24, 2026',
    metaTitle: '2026 Kia Sportage Trims, Specs and MPG',
    metaDescription:
      '2026 Kia Sportage specs by trim: LX to X-Pro Prestige, engine output, combined mpg with front- or all-wheel drive, and what the off-road X-Line adds.',
    images: [
      '/product-images/2026-kia-sportage-white-front-three-quarter.webp',
      '/product-images/2026-kia-sportage-grey-rear-three-quarter.webp',
      '/product-images/2026-kia-sportage-blue-grey-front-view.webp',
      '/product-images/2026-kia-sportage-silver-rear-view.webp',
      '/product-images/2026-kia-sportage-cabin-widescreen-displays.webp',
      '/product-images/2026-kia-sportage-black-seats-red-stitching.webp',
      '/product-images/2026-kia-sportage-black-leather-white-stitching.webp',
      '/product-images/2026-kia-sportage-earlier-cabin-old-badge.webp',
    ],
    // Every file in the owner's Sportage folder is published (2026-11-24). The
    // last image is a cabin from an earlier Sportage generation, and says so.
    imageAlts: [
      'White Kia Sportage on a white studio background, front three-quarter view',
      'Grey Kia Sportage from the rear, roof rails and a silver skid plate',
      'Blue-grey Kia Sportage on a white studio background, straight-on front view',
      'Silver Kia Sportage straight-on rear view on a white studio background',
      'Kia Sportage cabin with twin widescreen displays and a rotary gear selector',
      'Black leather seats with red stitching and an embroidered headrest badge',
      'Black leather front seats with white contrast stitching in an SUV cabin',
      'Earlier Kia Sportage cabin with the old Kia badge, rotary climate dials and an 8-inch screen',
    ],
    highlights: [
      { label: 'Engine', value: '2.5L, 187 hp' },
      { label: 'Drive', value: 'FWD or AWD' },
      { label: 'Combined mpg', value: 'Up to 28' },
      { label: 'Trims', value: 'Six' },
      { label: 'Seats', value: 'Five' },
    ],
    variants: [
      {
        label: 'Trim and drive',
        options: [
          { label: 'LX', note: 'Front-wheel drive, 28 mpg combined' },
          { label: 'LX AWD', note: 'All-wheel drive, 26 mpg combined' },
          { label: 'EX', note: 'Front-wheel drive, 28 mpg combined' },
          { label: 'EX AWD', note: 'All-wheel drive, 26 mpg combined' },
          { label: 'X-Line', note: 'All-wheel drive only, 26 mpg combined' },
          { label: 'SX', note: 'Front-wheel drive only, 28 mpg combined' },
          { label: 'SX Prestige', note: 'Front-wheel drive, 28 mpg combined' },
          { label: 'SX Prestige AWD', note: 'All-wheel drive, 26 mpg combined' },
          { label: 'X-Pro Prestige', note: 'All-wheel drive only, 24 mpg combined' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'kia.com/us 2026 Sportage comparison and trim specification pages, read November 24, 2026',
      note: 'Kia’s starting MSRPs, which exclude destination and handling, tax, title and licence fees. Kia’s 2026 Sportage pricing table lists a $1,495 destination charge and an all-wheel-drive MSRP for the LX, EX and SX Prestige; it lists no all-wheel-drive SX, so the SX is front-wheel drive only.',
      modelPrices: {
        LX: {
          label: '2026 Sportage LX',
          amount: '$28,790',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage comparison page, read November 24, 2026',
          note: 'Front-wheel drive, 28 mpg combined',
        },
        EX: {
          label: '2026 Sportage EX',
          amount: '$30,590',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage comparison page, read November 24, 2026',
          note: 'Front-wheel drive, 28 mpg combined',
        },
        SX: {
          label: '2026 Sportage SX',
          amount: '$34,390',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage comparison page, read November 24, 2026',
          note: 'Front-wheel drive, 28 mpg combined',
        },
        'SX Prestige': {
          label: '2026 Sportage SX Prestige',
          amount: '$36,390',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage comparison page, read November 24, 2026',
          note: 'Front-wheel drive, 28 mpg combined',
        },
        'X-Line': {
          label: '2026 Sportage X-Line',
          amount: '$33,090',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage X-Line specification page, read November 24, 2026',
          note: 'All-wheel drive only, 26 mpg combined',
        },
        'X-Pro Prestige': {
          label: '2026 Sportage X-Pro Prestige',
          amount: '$39,690',
          asOf: '2026-11-24',
          source: 'kia.com/us 2026 Sportage comparison page, read November 24, 2026',
          note: 'All-wheel drive only, 24 mpg combined',
        },
        'LX AWD': {
          label: '2026 Sportage LX, all-wheel drive',
          amount: '$30,590',
          asOf: '2026-11-25',
          source: 'Kia 2026 Sportage pricing table, read November 25, 2026',
          note: 'All-wheel drive, 26 mpg combined',
        },
        'EX AWD': {
          label: '2026 Sportage EX, all-wheel drive',
          amount: '$32,390',
          asOf: '2026-11-25',
          source: 'Kia 2026 Sportage pricing table, read November 25, 2026',
          note: 'All-wheel drive, 26 mpg combined',
        },
        'SX Prestige AWD': {
          label: '2026 Sportage SX Prestige, all-wheel drive',
          amount: '$38,190',
          asOf: '2026-11-25',
          source: 'Kia 2026 Sportage pricing table, read November 25, 2026',
          note: 'All-wheel drive, 26 mpg combined',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat compact SUV' },
      { label: 'Engine', value: '2.5L four-cylinder, 187 hp' },
      { label: 'Transmission', value: '8-speed automatic' },
      { label: 'Drive', value: 'Front-wheel drive or all-wheel drive' },
      { label: 'Combined economy', value: '28 mpg with front-wheel drive, 26 with all-wheel drive' },
      { label: 'All-wheel-drive-only trims', value: 'X-Line and X-Pro Prestige; the SX is front-wheel drive only' },
      { label: 'Best economy', value: '28 mpg combined on the front-wheel-drive LX, EX, SX and SX Prestige' },
      { label: 'Worst economy in the range', value: '24 mpg combined on the X-Pro Prestige' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Kia' },
      { label: 'Model', value: 'Sportage' },
      { label: 'Trims', value: 'LX, EX, SX, SX Prestige, X-Line and X-Pro Prestige' },
      { label: 'Engine', value: '2.5L four-cylinder petrol' },
      { label: 'Paint', value: 'Kia’s pages used here did not list one consolidated palette, so no colour list is given' },
      { label: 'Seating', value: 'Five' },
    ],
    specs: [
      {
        group: 'Powertrain and performance',
        rows: [
          { label: 'Engine', value: '2.5L four-cylinder, 187 hp' },
          { label: 'Transmission', value: '8-speed automatic' },
          { label: 'Drive', value: 'Front-wheel drive or all-wheel drive, depending on trim' },
          { label: 'Fuel', value: 'Regular unleaded' },
        ],
      },
      {
        group: 'Economy',
        rows: [
          { label: 'LX, EX, SX and SX Prestige, front-wheel drive', value: '28 mpg combined' },
          { label: 'LX, EX and SX Prestige, all-wheel drive', value: '26 mpg combined' },
          { label: 'X-Line', value: '26 mpg combined, all-wheel drive only' },
          { label: 'X-Pro Prestige', value: '24 mpg combined, all-wheel drive only' },
        ],
      },
      {
        group: 'Trim ladder',
        rows: [
          { label: 'LX', value: 'Entry trim, front-wheel drive or all-wheel drive' },
          { label: 'EX', value: 'Mid trim, front-wheel drive or all-wheel drive' },
          { label: 'SX', value: 'Upper trim, front-wheel drive only' },
          { label: 'SX Prestige', value: 'Top trim that offers front-wheel drive or all-wheel drive' },
          { label: 'X-Line', value: 'All-wheel drive only, 26 mpg combined' },
          { label: 'X-Pro Prestige', value: 'All-wheel drive only, 24 mpg combined' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Prices are starting MSRPs before destination and handling; Kia’s 2026 pricing table lists a destination charge on top of every figure.',
          'Kia’s 2026 pricing table lists no all-wheel-drive SX, so this page describes the SX as front-wheel drive only.',
          'The X-Line and X-Pro Prestige are all-wheel drive only, which is why their economy figures are lower.',
          'Kia’s pages used here list no consolidated paint palette, so this page gives none.',
          'Every output and rating is Kia’s own published figure; this page is not a road test.',
        ],
      },
    ],
  },

  'volkswagen-tiguan-2026': {
    slug: 'volkswagen-tiguan-2026',
    informational: true,
    displayName: '2026 Volkswagen Tiguan',
    status: 'available',
    product: {
      name: '2026 Volkswagen Tiguan',
      category: 'Cars',
      categorySlug: 'cars',
      brand: 'Volkswagen',
      addedAt: '2026-11-24',
      primaryKeyword: '2026 Volkswagen Tiguan trims and specs',
      secondaryKeywords: [
        'Volkswagen Tiguan fuel economy',
        'Tiguan 4MOTION',
        'Tiguan SEL R-Line Turbo',
      ],
      description:
        'Volkswagen’s five-seat compact SUV, sold in the US in four trims on a 2.0L turbo engine, with front-wheel drive or 4MOTION all-wheel drive.',
      features: [
        '2.0L turbo four with 201 hp, or 268 hp in the SEL R-Line Turbo',
        '29 mpg combined in the front-wheel-drive S',
        'Four trims, from the S to the SEL R-Line Turbo',
        '4MOTION all-wheel drive available on the S, SE and SE R-Line Black, standard on the SEL R-Line Turbo',
        'An 8-speed automatic across the range',
      ],
    },
    specSource:
      'Volkswagen of America’s 2026 Tiguan pricing sheet and press kit, read on November 24, 2026',
    metaTitle: '2026 Volkswagen Tiguan Trims, Specs and MPG',
    metaDescription:
      '2026 Volkswagen Tiguan specs by trim: S to SEL R-Line Turbo, horsepower, combined mpg, front- or all-wheel drive and what each trim adds inside.',
    images: [
      '/product-images/2026-volkswagen-tiguan-white-rear-three-quarter.webp',
      '/product-images/2026-volkswagen-tiguan-silver-side-profile.webp',
      '/product-images/2026-volkswagen-tiguan-orange-cabin-dashboard.webp',
      '/product-images/2026-volkswagen-tiguan-orange-rear-seats.webp',
      '/product-images/2026-volkswagen-tiguan-cabin-open-sunroof.webp',
      '/product-images/2026-volkswagen-tiguan-white-front-three-quarter.webp',
      '/product-images/2026-volkswagen-tiguan-white-front-view.webp',
      '/product-images/2026-toyota-grand-highlander-white-rear-three-quarter.webp',
    ],
    // Every file in the owner's Tiguan folder is published (2026-11-24). Two of
    // them show the previous Tiguan design, and the last one is a Toyota Grand
    // Highlander, so each alt says what the picture really shows.
    imageAlts: [
      'White Volkswagen Tiguan from the rear, TIGUAN lettering and a full-width light bar',
      'Silver Volkswagen Tiguan side profile in front of a white building',
      'Volkswagen Tiguan cabin with orange leather, wood trim and a large central touchscreen',
      'Orange and black quilted leather rear seats in a Volkswagen Tiguan',
      'Volkswagen Tiguan dashboard and orange seats seen through an open panoramic sunroof',
      'White Volkswagen Tiguan from an earlier generation, front three-quarter view',
      'White earlier-generation Volkswagen Tiguan straight-on front view with black wheels',
      'White Toyota Grand Highlander SUV from the rear, HIGHLANDER lettering on the tailgate',
    ],
    highlights: [
      { label: 'Engine', value: '2.0L turbo' },
      { label: 'Power', value: '201 or 268 hp' },
      { label: 'Drive', value: 'FWD or 4MOTION' },
      { label: 'Best combined', value: '29 mpg' },
      { label: 'Trims', value: 'Four' },
    ],
    variants: [
      {
        label: 'Trim',
        options: [
          { label: 'S', note: '201 hp, front-wheel drive, 29 mpg combined' },
          { label: 'S 4MOTION', note: '201 hp, all-wheel drive, 25 mpg combined' },
          { label: 'SE', note: '201 hp, front-wheel drive, 28 mpg combined' },
          { label: 'SE 4MOTION', note: '201 hp, all-wheel drive, 25 mpg combined' },
          { label: 'SE R-Line Black', note: '201 hp, front-wheel drive, 28 mpg combined' },
          { label: 'SE R-Line Black 4MOTION', note: '201 hp, all-wheel drive, 25 mpg combined' },
          { label: 'SEL R-Line Turbo', note: '268 hp, all-wheel drive, 25 mpg combined' },
        ],
      },
    ],
    priceBox: {
      label: 'Starting MSRP by trim',
      asOf: '2026-11-24',
      source: 'Volkswagen of America 2026 Tiguan pricing sheet, read November 24, 2026',
      note: 'Volkswagen’s starting MSRPs, before a $1,475 destination charge, tax, title and dealer fees. The 4MOTION versions are priced separately here because Volkswagen publishes both figures; options add to them.',
      modelPrices: {
        S: {
          label: '2026 Tiguan S',
          amount: '$30,805',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, front-wheel drive, 29 mpg combined',
        },
        'S 4MOTION': {
          label: '2026 Tiguan S 4MOTION',
          amount: '$32,305',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, all-wheel drive, 25 mpg combined',
        },
        SE: {
          label: '2026 Tiguan SE',
          amount: '$33,605',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, front-wheel drive, 28 mpg combined',
        },
        'SE 4MOTION': {
          label: '2026 Tiguan SE 4MOTION',
          amount: '$35,105',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, all-wheel drive, 25 mpg combined',
        },
        'SE R-Line Black': {
          label: '2026 Tiguan SE R-Line Black',
          amount: '$37,245',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, front-wheel drive, 28 mpg combined',
        },
        'SE R-Line Black 4MOTION': {
          label: '2026 Tiguan SE R-Line Black 4MOTION',
          amount: '$38,745',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '201 hp, all-wheel drive, 25 mpg combined',
        },
        'SEL R-Line Turbo': {
          label: '2026 Tiguan SEL R-Line Turbo',
          amount: '$43,085',
          asOf: '2026-11-24',
          source: 'Volkswagen of America 2026 Tiguan pricing sheet',
          note: '268 hp, all-wheel drive only, 25 mpg combined',
        },
      },
    },
    keySpecs: [
      { label: 'Body style', value: 'Five-seat compact SUV' },
      { label: 'Engine', value: '2.0L turbo four; 268 hp in the SEL R-Line Turbo' },
      { label: 'Power', value: '201 hp in the S, SE and SE R-Line Black' },
      { label: 'Transmission', value: '8-speed automatic' },
      { label: 'Drive', value: 'Front-wheel drive, or 4MOTION all-wheel drive' },
      { label: 'Combined economy', value: '29 mpg (S FWD), 28 (SE and SE R-Line Black FWD), 25 (all 4MOTION versions)' },
      { label: 'All-wheel drive', value: 'Optional on the S, SE and SE R-Line Black; standard on the SEL R-Line Turbo' },
      { label: 'Seating', value: 'Five' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Volkswagen' },
      { label: 'Model', value: 'Tiguan' },
      { label: 'Trims', value: 'S, SE, SE R-Line Black and SEL R-Line Turbo' },
      { label: 'Engine', value: '2.0L turbocharged four-cylinder petrol' },
      { label: 'Transmission', value: '8-speed automatic' },
      {
        label: 'Paint',
        value: 'Volkswagen’s pricing sheet and press kit did not list a consolidated palette, so no colour list is given here',
      },
    ],
    specs: [
      {
        group: 'Powertrain and performance',
        rows: [
          { label: 'Engine', value: '2.0L turbocharged four-cylinder' },
          { label: 'Power, S, SE and SE R-Line Black', value: '201 hp' },
          { label: 'Power, SEL R-Line Turbo', value: '268 hp' },
          { label: 'Transmission', value: '8-speed automatic' },
          { label: 'Drive', value: 'Front-wheel drive or 4MOTION all-wheel drive' },
          { label: 'Fuel', value: 'Regular unleaded' },
        ],
      },
      {
        group: 'Economy',
        rows: [
          { label: 'S, front-wheel drive', value: '29 mpg combined' },
          { label: 'SE and SE R-Line Black, front-wheel drive', value: '28 mpg combined' },
          { label: 'S, SE and SE R-Line Black with 4MOTION', value: '25 mpg combined' },
          { label: 'SEL R-Line Turbo', value: '25 mpg combined, 4MOTION only' },
          {
            label: 'What 4MOTION costs at the pump',
            value: 'Three to four mpg combined against the equivalent front-wheel-drive trim',
          },
        ],
      },
      {
        group: 'Trim ladder',
        rows: [
          { label: 'S', value: 'Entry trim, 201 hp, front-wheel drive or 4MOTION' },
          { label: 'SE', value: 'Mid trim, 201 hp, front-wheel drive or 4MOTION' },
          { label: 'SE R-Line Black', value: 'R-Line styling trim, 201 hp, front-wheel drive or 4MOTION' },
          { label: 'SEL R-Line Turbo', value: 'Top trim, 268 hp, 4MOTION only' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Prices are starting MSRPs before the destination charge, tax and dealer fees, and Volkswagen publishes both the front-wheel-drive and 4MOTION figures.',
          'The 268 hp engine is only available on the SEL R-Line Turbo, which is all-wheel drive only.',
          '4MOTION costs about three to four mpg combined against the front-wheel-drive version of the same trim.',
          'Volkswagen’s pricing sheet and press kit did not list a consolidated paint palette, so this page gives none.',
          'Every output and rating is Volkswagen’s own published figure; this page is not a road test.',
        ],
      },
    ],
  },

  // ── Headphones (2026-12-08) ───────────────────────────────────────────────
  // Standalone: not in the catalog, so no shop card and no /product page. Every
  // value below is Apple's own published figure, from the technical
  // specifications page and the 16 March 2026 newsroom announcement.
  'apple-airpods-max-2': {
    slug: 'apple-airpods-max-2',
    // Apple's own US store figure, read on the date below. The Amazon button
    // sits on the same page: owner decision of 2026-10-21 (memory.md rule 3).
    priceBox: {
      label: "Apple's US store price",
      amount: '$549',
      asOf: '2026-12-08',
      source:
        "Apple's US online store, checked December 8, 2026; MacRumors' AirPods Max roundup also gives $549",
    },
    displayName: 'Apple AirPods Max 2',
    status: 'available',
    product: {
      name: 'Apple AirPods Max 2',
      category: 'Audio & Wearables',
      categorySlug: 'audio-wearables',
      brand: 'Apple',
      buyUrl: 'https://link.amazon/B05ccvrwN',
      addedAt: '2026-12-08',
      description:
        "Apple's second-generation over-ear headphones: an H2 chip in each ear cup, up to 1.5x more Active Noise Cancellation than the previous generation, nine microphones and lossless audio over USB-C.",
      features: [
        'H2 headphone chip in each ear cup',
        'Nine microphones: eight for Active Noise Cancellation and three for voice pickup',
        'Up to 20 hours of listening with Active Noise Cancellation on',
        'Lossless Audio and ultra-low latency audio over USB-C',
        'Adaptive Audio, Transparency mode, Conversation Awareness and Voice Isolation',
        '386.2 g, with a Smart Case that holds charge in an ultra-low-power state',
      ],
    },
    specSource:
      "Apple's AirPods Max 2 technical specifications page and its newsroom announcement of March 16, 2026, both read in December 2026, together with MacRumors' AirPods Max roundup for the launch price",
    metaDescription:
      'AirPods Max 2 spec sheet: the H2 chip in each ear cup, nine microphones, up to 20 hours with noise cancellation, USB-C lossless audio and the Smart Case.',
    // Default gallery first (the four numbered files), then one image per
    // colourway. 1.jfif and Blue.jfif are the same supplied picture, so the blue
    // studio shot appears in both places on purpose.
    images: [
      '/product-images/apple-airpods-max-2-blue-studio.webp',
      '/product-images/apple-airpods-max-2-starlight-box.webp',
      '/product-images/apple-airpods-max-2-worn-starlight.webp',
      '/product-images/apple-airpods-max-2-worn-midnight.webp',
      '/product-images/apple-airpods-max-2-colour-blue.webp',
      '/product-images/apple-airpods-max-2-colour-midnight.webp',
      '/product-images/apple-airpods-max-2-colour-orange.webp',
      '/product-images/apple-airpods-max-2-colour-purple.webp',
      '/product-images/apple-airpods-max-2-colour-silver.webp',
      '/product-images/apple-airpods-max-2-colour-starlight.webp',
    ],
    imageAlts: [
      'Blue AirPods Max 2 over-ear headphones against a pink studio backdrop',
      'Starlight AirPods Max 2 in an open white box on a white surface',
      'Woman with her hair tied up wearing white over-ear headphones, arm raised',
      'Man in sunglasses and a grey hoodie wearing black over-ear headphones',
      'Blue AirPods Max 2 shown side-on with both ear cushions visible',
      'Midnight AirPods Max 2 on a dark studio surface',
      'Orange AirPods Max 2 on a pale cream studio background',
      'Purple AirPods Max 2 against a light lilac studio background',
      'Silver AirPods Max 2 against a light grey studio background',
      'Starlight AirPods Max 2 against a warm beige studio backdrop',
    ],
    highlights: [
      { label: 'Chip', value: 'H2 in each ear cup' },
      { label: 'Microphones', value: 'Nine in total' },
      { label: 'Listening time', value: 'Up to 20 h' },
      { label: 'Weight', value: '386.2 g' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    // The chips move the main image only; the price box above is one figure and
    // does not change with the colour. Apple publishes five colours — Silver is
    // in the supplied image set but is not one of them, so the note says so.
    variants: [
      {
        label: 'Colour',
        options: [
          { label: 'Default' },
          { label: 'Blue' },
          { label: 'Midnight' },
          { label: 'Orange' },
          { label: 'Purple' },
          { label: 'Silver' },
          { label: 'Starlight' },
        ],
        note: 'Apple lists five colours for AirPods Max 2: Midnight, Starlight, Blue, Purple and Orange. Silver is shown because the supplied image set includes it, not as an Apple colourway.',
      },
    ],
    variantImages: {
      Default: '/product-images/apple-airpods-max-2-blue-studio.webp',
      Blue: '/product-images/apple-airpods-max-2-colour-blue.webp',
      Midnight: '/product-images/apple-airpods-max-2-colour-midnight.webp',
      Orange: '/product-images/apple-airpods-max-2-colour-orange.webp',
      Purple: '/product-images/apple-airpods-max-2-colour-purple.webp',
      Silver: '/product-images/apple-airpods-max-2-colour-silver.webp',
      Starlight: '/product-images/apple-airpods-max-2-colour-starlight.webp',
    },
    keySpecs: [
      { label: 'Driver', value: 'Apple-designed dynamic driver' },
      { label: 'Chip', value: 'Apple H2 headphone chip, one in each ear cup' },
      { label: 'Noise cancellation', value: 'Up to 1.5x more than the previous generation, per Apple' },
      { label: 'Listening modes', value: 'Active Noise Cancellation, Transparency and Adaptive Audio' },
      { label: 'Listening time', value: 'Up to 20 hours with Active Noise Cancellation on' },
      { label: 'Quick charge', value: '5 minutes for around 1.5 hours' },
      { label: 'Connector', value: 'USB-C for charging and wired lossless audio' },
      { label: 'Weight', value: '386.2 g (13.6 oz), including the cushions' },
    ],
    additionalInfo: [
      { label: 'Brand', value: 'Apple' },
      { label: 'Model', value: 'AirPods Max 2 (2026)' },
      { label: 'Colours Apple lists', value: 'Midnight, Starlight, Blue, Purple and Orange' },
      { label: 'In the box', value: 'AirPods Max 2, Smart Case, USB-C Charge Cable and documentation' },
      { label: 'Controls', value: 'Digital Crown and a listening mode button, plus Siri' },
      { label: 'Smart Case weight', value: '134.5 g (4.74 oz)' },
      { label: 'Bluetooth', value: 'Version 5.3' },
    ],
    specs: [
      {
        group: 'Audio',
        rows: [
          { label: 'Driver', value: 'Apple-designed dynamic driver' },
          { label: 'Amplifier', value: 'Custom high dynamic range amplifier' },
          { label: 'Equalisation', value: 'Adaptive EQ' },
          { label: 'Spatial audio', value: 'Personalized Spatial Audio with dynamic head tracking' },
          { label: 'Lossless audio', value: 'Over USB-C, with ultra-low latency audio' },
          { label: 'Recording', value: 'Studio-quality audio recording' },
        ],
      },
      {
        group: 'Noise cancellation and calls',
        rows: [
          {
            label: 'Active Noise Cancellation',
            value: 'Up to 1.5x more effective than the previous generation, per Apple',
          },
          { label: 'Transparency mode', value: 'Yes, with a new DSP algorithm Apple says is more natural' },
          { label: 'Adaptive Audio', value: 'Yes — mixes cancellation and Transparency automatically' },
          { label: 'Conversation Awareness', value: 'Yes' },
          { label: 'Voice Isolation', value: 'Yes' },
          { label: 'Loud Sound Reduction', value: 'Yes' },
          { label: 'Microphones', value: 'Nine: eight for cancellation, three for voice pickup (two shared)' },
        ],
      },
      {
        group: 'Battery and charging',
        rows: [
          { label: 'Listening time', value: 'Up to 20 hours with Active Noise Cancellation on' },
          { label: 'Quick charge', value: '5 minutes for around 1.5 hours of listening' },
          { label: 'Charging port', value: 'USB-C' },
          { label: 'Smart Case', value: 'Storage puts the headphones in an ultra-low-power state that holds charge' },
        ],
      },
      {
        group: 'Connectivity and controls',
        rows: [
          { label: 'Bluetooth', value: 'Version 5.3' },
          { label: 'Wired audio', value: 'USB-C, for lossless and ultra-low latency listening' },
          { label: 'Digital Crown', value: 'Volume, play/pause, calls, camera remote, track skip and Siri' },
          { label: 'Listening mode button', value: 'Switches between the listening modes' },
          { label: 'Siri', value: '“Siri” or “Hey Siri”, with Siri Interactions' },
          { label: 'Live Translation', value: 'Yes, for in-person conversation' },
        ],
      },
      {
        group: 'Physical',
        rows: [
          { label: 'Dimensions', value: '168.6 x 83.4 x 187.3 mm, including the cushions' },
          { label: 'Weight', value: '386.2 g (13.6 oz) with cushions; Smart Case 134.5 g (4.74 oz)' },
          { label: 'Sensors', value: 'Optical, position, case-detect and accelerometer in each cup; gyroscope in the left' },
          { label: 'In the box', value: 'AirPods Max 2, Smart Case, USB-C Charge Cable and documentation' },
        ],
      },
      {
        group: 'Notable limitations',
        items: [
          'Apple publishes no Bluetooth codec list for this model, so this page names none.',
          'Apple lists no water- or sweat-resistance rating on the specification page.',
          'No folding step is described; the headphones travel in the Smart Case.',
          'The number of devices that can be connected at once is not stated on the specification page.',
          'Apple notes that on non-Apple devices some functionality may be limited.',
        ],
      },
    ],
  },
}

/**
 * Every slug that has a Quick Look page. Derived from QUICK_LOOK itself, so a
 * standalone entry (which has no catalog record to be filtered by) is included
 * automatically. Entries appear in the order they are declared.
 */
export const QUICK_LOOK_SLUGS: string[] = Object.keys(QUICK_LOOK)

/** Canonical href for a Quick Look page. */
export const quickLookHref = (slug: string): string => `/quick-look/${slug}`

export function getQuickLookEntry(slug: string): QuickLookEntry | undefined {
  return QUICK_LOOK[slug]
}

/** A resolved Quick Look page: its entry plus the product it renders. */
export interface QuickLookView {
  entry: QuickLookEntry
  /** The catalog record, or the Product-shaped view built from a standalone entry. */
  product: Product
  /** True when the entry carried its own product facts instead of joining a record. */
  standalone: boolean
}

/**
 * The product facts a Quick Look page renders, from whichever source it uses:
 * the catalog record when the slug has one, otherwise the entry's own `product`
 * fields, mapped onto the Product shape every component already accepts.
 *
 * Returns undefined when the slug has no entry at all, or when it is standalone
 * with no `product` block — the route turns that into a 404 rather than
 * rendering a page around missing data.
 */
export function resolveQuickLook(slug: string): QuickLookView | undefined {
  const entry = QUICK_LOOK[slug]
  if (!entry) return undefined

  const record = PRODUCTS.find((product) => product.slug === slug)
  if (record) return { entry, product: record, standalone: false }

  const own = entry.product
  if (!own) return undefined

  const images = getQuickLookImages(entry)

  return {
    entry,
    standalone: true,
    product: {
      id: `ql-${slug}`,
      slug,
      name: own.name,
      category: own.category,
      categorySlug: own.categorySlug,
      // No price is carried without a check date, so the page cannot show a
      // stale number: datedPrice() returns null and the buy button states
      // where the price lives (see src/lib/site.ts).
      price: own.priceCheckedOn ? (own.price ?? null) : null,
      ...(own.oldPrice != null ? { oldPrice: own.oldPrice } : {}),
      image: own.image ?? '📦',
      ...(images[0] ? { imageUrl: images[0] } : {}),
      // Amazon's own figures. RatingStars labels them as Amazon's; an entry
      // that has none renders no rating row at all.
      rating: own.rating ?? null,
      reviews: own.reviews ?? 0,
      description: own.description,
      features: own.features,
      // Absent on an informational entry: the page renders no purchase panel,
      // so there is no link for a button to use.
      ...(own.buyUrl ? { buyUrl: own.buyUrl } : {}),
      // The page's own content date, so a standalone Quick Look page still gets
      // a real `lastmod` in the sitemap (productDate reads `addedAt`).
      ...(own.addedAt ? { addedAt: own.addedAt } : {}),
      ...(own.altText ? { altText: own.altText } : {}),
      ...(own.metaTitle ? { metaTitle: own.metaTitle } : {}),
      ...(own.metaDescription ? { metaDescription: own.metaDescription } : {}),
      ...(own.primaryKeyword ? { primaryKeyword: own.primaryKeyword } : {}),
      ...(own.secondaryKeywords ? { secondaryKeywords: own.secondaryKeywords } : {}),
    },
  }
}

/**
 * The product behind a Quick Look entry — the catalog record when there is one,
 * otherwise the standalone entry's own facts. Undefined means no page.
 */
export function getQuickLookProduct(slug: string): Product | undefined {
  return resolveQuickLook(slug)?.product
}

/**
 * Gallery images for a Quick Look page. A linked entry puts the record's own
 * photo first and then its extras; a standalone entry simply lists its copied
 * images here (its record has no photo). Only paths that look like real files
 * under public/product-images are returned.
 */
export function getQuickLookImages(entry: QuickLookEntry): string[] {
  const product = PRODUCTS.find((p) => p.slug === entry.slug)
  const all = [product?.imageUrl, ...(entry.images ?? [])]
  return all.filter(
    (image): image is string =>
      typeof image === 'string' && image.startsWith('/product-images/'),
  )
}

/**
 * Snapshot of every Quick Look page for the listing grid, in declaration
 * order: linked and standalone entries alike, each with its resolved product.
 */
export function getQuickLookCatalog(): QuickLookView[] {
  const views = QUICK_LOOK_SLUGS.flatMap((slug) => {
    const view = resolveQuickLook(slug)
    return view ? [view] : []
  })
  // Announced-but-not-yet-released products lead the index: a reader is most
  // likely to be looking one up, and the sort is stable, so every other entry
  // keeps its curated order.
  return views.sort(
    (a, b) => Number(b.entry.status === 'upcoming') - Number(a.entry.status === 'upcoming'),
  )
}

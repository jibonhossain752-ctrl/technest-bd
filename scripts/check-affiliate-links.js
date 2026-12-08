/**
 * Affiliate link checker — `npm run affiliate:check`.
 *
 * Reports how much of the catalogue has a link in src/data/affiliate-links.ts:
 *
 *   - how many products the catalogue has, and how many have a usable link;
 *   - the slugs still missing a link;
 *   - any URL that fails the same rule the button uses
 *     (src/data/affiliate-links.ts `isValidAffiliateUrl`), plus entries that can
 *     never render (no merchant) and keys that match no product or Quick Look
 *     page, both as warnings.
 *
 * It exits non-zero ONLY for a malformed URL. Missing links are normal — the
 * site renders no button for them — so this is deliberately NOT part of
 * `npm run build` and can never block a deploy.
 *
 * The data file is TypeScript, so it is read as text and its object literal is
 * parsed here (brace/string aware) rather than imported. Keep the map a plain
 * literal of `'slug': { ... }` entries, as the file's own comment shows.
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const LINKS_FILE = path.join(ROOT, 'src', 'data', 'affiliate-links.ts')
const PRODUCTS_FILE = path.join(ROOT, 'src', 'data', 'products.ts')
const QUICK_LOOK_FILE = path.join(ROOT, 'src', 'data', 'quick-look.ts')

/** Same rule as isValidAffiliateUrl in src/data/affiliate-links.ts. */
const REJECTED_FRAGMENTS = ['todo', 'placeholder', 'example.com', '#']

function isValidUrl(url) {
  if (typeof url !== 'string') return false
  if (!url.startsWith('https://')) return false
  if (url.length <= 'https://'.length) return false
  if (/\s/.test(url)) return false
  const lower = url.toLowerCase()
  return !REJECTED_FRAGMENTS.some((fragment) => lower.includes(fragment))
}

/** Text of the object literal assigned to `affiliateLinks`. */
function literalOf(source, name) {
  const marker = source.indexOf(`export const ${name}`)
  if (marker < 0) return ''
  const open = source.indexOf('{', marker)
  if (open < 0) return ''
  let depth = 0
  let quote = null
  for (let i = open; i < source.length; i++) {
    const char = source[i]
    if (quote) {
      if (char === '\\') i++
      else if (char === quote) quote = null
      continue
    }
    if (char === "'" || char === '"' || char === '`') quote = char
    else if (char === '{') depth++
    else if (char === '}') {
      depth--
      if (depth === 0) return source.slice(open + 1, i)
    }
  }
  return ''
}

/** Top-level entries of the map, split on commas outside nested objects. */
function splitEntries(literal) {
  const entries = []
  let depth = 0
  let quote = null
  let current = ''
  for (let i = 0; i < literal.length; i++) {
    const char = literal[i]
    if (quote) {
      current += char
      if (char === '\\') {
        current += literal[i + 1] ?? ''
        i++
      } else if (char === quote) quote = null
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      current += char
      continue
    }
    if (char === '{') depth++
    if (char === '}') depth--
    if (char === ',' && depth === 0) {
      if (current.trim()) entries.push(current.trim())
      current = ''
      continue
    }
    current += char
  }
  if (current.trim()) entries.push(current.trim())
  return entries
}

/** Product slugs, from the catalogue's own object literals. */
function productSlugs() {
  const lines = fs.readFileSync(PRODUCTS_FILE, 'utf8').split(/\r?\n/)
  const slugs = []
  let inside = false
  let buffer = []
  for (const line of lines) {
    if (!inside && line === '  {') {
      inside = true
      buffer = []
      continue
    }
    if (inside && line === '  },') {
      const match = buffer.join('\n').match(/slug: '([^']+)'/)
      // Filter/listing constants at the end of the file have a slug key too;
      // only real product records carry an `id`.
      if (match && /^\s*id: /m.test(buffer.join('\n'))) slugs.push(match[1])
      inside = false
      continue
    }
    if (inside) buffer.push(line)
  }
  return slugs
}

/** Quick Look slugs, so a spec-sheet-only key is not reported as a typo. */
function quickLookSlugs() {
  const source = fs.readFileSync(QUICK_LOOK_FILE, 'utf8')
  const body = source.slice(source.indexOf('export const QUICK_LOOK'))
  return [...body.matchAll(/^\s{4}slug: '([^']+)'/gm)].map((match) => match[1])
}

function main() {
  const products = productSlugs()
  const quickLook = quickLookSlugs()
  const literal = literalOf(fs.readFileSync(LINKS_FILE, 'utf8'), 'affiliateLinks')

  const entries = splitEntries(literal).map((text) => {
    const key = text.match(/^\s*(['"])([^'"]+)\1\s*:/)
    const merchant = text.match(/merchant:\s*(['"])([^'"]*)\1/)
    const urls = [...text.matchAll(/url:\s*(['"])([^'"]*)\1/g)].map((m) => m[2])
    return {
      slug: key ? key[2] : '(unparsed entry)',
      merchant: merchant ? merchant[2].trim() : '',
      urls,
    }
  })

  const known = new Set([...products, ...quickLook])
  const linked = new Map()
  const invalid = []
  const noMerchant = []
  const unknown = []

  for (const entry of entries) {
    if (!known.has(entry.slug)) unknown.push(entry.slug)
    if (!entry.merchant) noMerchant.push(entry.slug)
    const bad = entry.urls.filter((url) => !isValidUrl(url))
    if (entry.urls.length === 0) bad.push('(no url)')
    if (bad.length > 0) invalid.push(`${entry.slug} → ${bad.join(', ')}`)
    if (entry.urls.length > 0 && bad.length === 0 && entry.merchant) linked.set(entry.slug, entry)
  }

  const catalogueLinked = products.filter((slug) => linked.has(slug))
  const missing = products.filter((slug) => !linked.has(slug))

  console.log('check-affiliate-links')
  console.log(`  products in catalogue: ${products.length}`)
  console.log(`  products with a link:  ${catalogueLinked.length}`)
  console.log(`  products without one:  ${missing.length}`)
  console.log(`  other keys (Quick Look only): ${[...linked.keys()].filter((slug) => !products.includes(slug)).length}`)

  if (missing.length > 0) {
    console.log('\n  missing links:')
    for (const slug of missing) console.log(`    - ${slug}`)
  }

  if (invalid.length > 0) {
    console.log('\n  INVALID URLs (these render no button):')
    for (const line of invalid) console.log(`    - ${line}`)
  } else {
    console.log('\n  invalid URLs: none')
  }

  if (noMerchant.length > 0) {
    console.log('\n  warning — entry has no merchant, so it can never render:')
    for (const slug of noMerchant) console.log(`    - ${slug}`)
  }
  if (unknown.length > 0) {
    console.log('\n  warning — key matches no product or Quick Look slug:')
    for (const slug of unknown) console.log(`    - ${slug}`)
  }

  if (invalid.length > 0) {
    console.error('\ncheck-affiliate-links: FAILED — fix the URLs listed above.')
    process.exit(1)
  }
  console.log('\ncheck-affiliate-links: OK')
}

main()

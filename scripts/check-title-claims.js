#!/usr/bin/env node
/**
 * check-title-claims.js — NON-BLOCKING sanity report (never wired into the build).
 *
 * Lists blog posts whose title/H1 carries a count ("7 Picks", "10 Best",
 * "5 Tips", "4 Things", etc.) that disagrees with a rough count of the items
 * found in the post body, plus:
 *   - "in stock" wording anywhere in the head fields or body,
 *   - "Review" in the title of a post whose body says it is not a hands-on
 *     review,
 *   - time-relative "today" wording.
 *
 * EXPECT FALSE POSITIVES. The item count is a heuristic: it counts `pick`
 * entries if the post uses them, otherwise H2 `heading` blocks minus common
 * non-item sections (FAQ, checklist, decision rule, etc.). Posts that are not
 * listicles (explainers, buying guides) will be flagged whenever their title
 * happens to contain a number. Read the output, do not treat it as a gate.
 *
 * Usage: npm run claims:check   (always exits 0)
 */
const fs = require('node:fs')
const path = require('node:path')

const file = path.join(process.cwd(), 'src', 'data', 'posts.ts')
let src
try {
  src = fs.readFileSync(file, 'utf8')
} catch {
  console.log('claims:check — src/data/posts.ts not found; nothing to check.')
  process.exit(0)
}

// Split into post blocks by slug marker.
const marker = /^  \{\r?\n    slug: '([^']+)',/gm
const matches = [...src.matchAll(marker)]
const counts = { blog: matches.length }

const numWord = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
}
const countRe = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:best|picks?|ways|tips?|things|features?|steps?|reasons?|differences?|rules?|checks?|mistakes?)\b/i

const findings = []

for (let i = 0; i < matches.length; i++) {
  const start = matches[i].index
  const end = i + 1 < matches.length ? matches[i + 1].index : src.length
  const block = src.slice(start, end)
  const slug = matches[i][1]

  const grab = (re) => {
    const m = block.match(re)
    return m ? m[1].replace(/\\'/g, "'").replace(/\\u2019/g, '’') : ''
  }
  const rawTitle = grab(/^    title:\s*'((?:[^'\\]|\\.)*)'/m)
  const metaTitle = grab(/^    metaTitle:\s*'((?:[^'\\]|\\.)*)'/m)
  const metaDescription = grab(/^    metaDescription:\s*\n?\s*'((?:[^'\\]|\\.)*)'/m)
  const head = [rawTitle, metaTitle, metaDescription].filter(Boolean)

  // body: everything before the first metaTitle/metaDescription/altText field
  const contentEnd = block.search(/^    (metaTitle|metaDescription|altText):/m)
  const body = contentEnd > 0 ? block.slice(0, contentEnd) : block

  for (const field of head) {
    const m = field.match(countRe)
    if (!m) continue
    const claimed = numWord[m[1].toLowerCase()] ?? Number(m[1])
    const pickCount = (body.match(/\bpick:\s*\{/g) || []).length
    const headingCount = (body.match(/\{ heading: '/g) || []).length
    const listCount = Math.max(...[...body.matchAll(/\{ list: \[([\s\S]*?)\] \}/g)].map((x) => (x[1].match(/'/g) || []).length / 2), 0)
    const items = pickCount > 0 ? pickCount : headingCount || listCount
    if (items > 0 && items !== claimed) {
      findings.push(
        `${slug}: head claims "${m[0]}" (${claimed}) but the body has ~${items} candidate item${items === 1 ? '' : 's'} (picks=${pickCount}, H2 blocks=${headingCount}) — verify or drop the count`,
      )
      break
    }
  }

  if (/\bin stock\b/i.test(block)) {
    findings.push(`${slug}: contains "in stock" wording — check whether the page actually stocks/sells the product`)
  }
  if (/\btoday\b/i.test(head.join(' ') + ' ' + body)) {
    findings.push(`${slug}: contains time-relative "today" wording`)
  }
  const titleHasReview = /review/i.test(rawTitle)
  const saysNotReview = /not a hands-on review|research summary, not/i.test(body)
  if (titleHasReview && saysNotReview) {
    findings.push(`${slug}: title says "Review" but the page says it is not a hands-on review`)
  }
}

console.log(`claims:check — ${counts.blog} blog posts scanned (heuristic, false positives expected)`)
if (!findings.length) {
  console.log('No candidate claims found.')
} else {
  for (const f of findings) console.log(' - ' + f)
  console.log(`\n${findings.length} candidate${findings.length === 1 ? '' : 's'} to review.`)
}
process.exit(0)

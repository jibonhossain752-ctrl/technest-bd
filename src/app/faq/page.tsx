'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FAQS, FAQ_CATEGORIES } from '@/data/faqs'
import PageIntro from '@/components/ui/PageIntro'
import { track } from '@/lib/tracking'

export default function FaqPage() {
  const [open, setOpen] = useState<string | null>(FAQS[0]?.id ?? null)
  const [category, setCategory] = useState('All')

  const filtered =
    category === 'All' ? FAQS : FAQS.filter((f) => f.category === category)

  return (
    <>
      <section className="faq container">
        <div className="blog-head">
          <PageIntro
            title="Frequently Asked Questions"
            description="How our affiliate links, prices, ratings and product research actually work"
          />
        </div>
        <div className="faq-filters">
          {['All', ...FAQ_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat)
                track('faq_category_select', undefined, { category: cat, _dedupKey: cat })
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="faq-list">
          {filtered.map((faq) => (
            <div
              className={`faq-item ${open === faq.id ? 'open' : ''}`}
              key={faq.id}
            >
              <button
                type="button"
                className="faq-question"
                onClick={() => {
                  const next = open === faq.id ? null : faq.id
                  setOpen(next)
                  track('faq_expand', undefined, {
                    question: faq.question.slice(0, 200),
                    location: 'faq-page',
                    _dedupKey: 'q-' + faq.question.slice(0, 200),
                  })
                }}
                aria-expanded={open === faq.id}
              >
                <span>{faq.question}</span>
                <span className="faq-icon" aria-hidden="true">
                  {open === faq.id ? '−' : '+'}
                </span>
              </button>
              {open === faq.id && (
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="empty-state faq-cta">
          <h3>Still have questions?</h3>
          <p>
            Send us a message. For questions about an Amazon order, contact
            Amazon — delivery, returns and warranty are handled there. See also
            our <Link href="/privacy">Privacy Policy</Link>.
          </p>
          <Link href="/contact" className="btn btn-primary">
            Contact Us
          </Link>
        </div>
      </section>
    </>
  )
}

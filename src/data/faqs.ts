export interface Faq {
  id: string
  question: string
  answer: string
  category: string
}

/**
 * Site FAQ. Every answer must describe how this site actually works: it is an
 * affiliate publisher, not a shop — no payments, delivery, returns or warranty
 * service happen here. Do not reintroduce shop-style promises (cash on
 * delivery, shipping times, own return windows) unless the business changes.
 */
export const FAQS: Faq[] = [
  {
    id: 'f1',
    question: 'Does GadgetErea sell products directly?',
    answer:
      'No. GadgetErea is an independent research and review site, not an online shop. We publish buying guides, comparisons and gadget news, then link to the retailer — usually Amazon — where the product is actually sold. Every purchase is completed on the retailer’s own website.',
    category: 'Buying on Amazon',
  },
  {
    id: 'f2',
    question: 'How does buying through your links work?',
    answer:
      'Click a “Buy on Amazon” or “Check current price on Amazon” button and the product opens on Amazon in a new tab. You pay Amazon directly, using your own Amazon account and payment method. We never see or store your payment details.',
    category: 'Buying on Amazon',
  },
  {
    id: 'f3',
    question: 'Who handles delivery, returns, refunds and warranty?',
    answer:
      'The retailer does. Because your order is placed with Amazon (or another retailer we link to), shipping times, delivery, cancellations, returns, refunds and warranty service are all governed by that retailer’s policies. Any question about an order has to go to them, not to us.',
    category: 'Buying on Amazon',
  },
  {
    id: 'f4',
    question: 'Are the prices on your site always current?',
    answer:
      'Prices and discounts change constantly on Amazon, so treat any figure here as the price we saw when the listing was last checked — not a live quote. When we could not confirm a price we show “Price unavailable” instead of guessing. Always confirm the current price on the Amazon listing before buying.',
    category: 'Pricing',
  },
  {
    id: 'f5',
    question: 'Do you test every product yourself?',
    answer:
      'No, and we do not pretend to. Many of our guides are research-based: we work from the manufacturer’s published specifications, the retailer’s listing details and documented independent reporting. Where an article involves hands-on use we say so, and where we have not used a product the article states that clearly.',
    category: 'Products & Reviews',
  },
  {
    id: 'f6',
    question: 'What do the star ratings on product cards mean?',
    answer:
      'They are Amazon’s customer rating and review count for that listing, labelled as such — for example “4.7 (18,744 reviews in Amazon)”. They are not our own score. A rating only appears when Amazon publishes both a score and a review count for the product.',
    category: 'Products & Reviews',
  },
  {
    id: 'f7',
    question: 'Do brands pay you for coverage or higher rankings?',
    answer:
      'No. Products are selected on specifications, documented performance, review volume and value. Affiliate commission is the only commercial relationship, it never changes what we say about a product, and it is disclosed on every page that contains an affiliate link.',
    category: 'Affiliate Links',
  },
  {
    id: 'f8',
    question: 'How do I unsubscribe or have my data deleted?',
    answer:
      'Email info@gadgeterea.com from the address you signed up with, or use the contact form, and we will remove your newsletter subscription or account details. Our Privacy Policy explains exactly what we store and why.',
    category: 'Privacy',
  },
]

export const FAQ_CATEGORIES = [...new Set(FAQS.map((f) => f.category))]

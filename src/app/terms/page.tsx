export const revalidate = 43200

import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import PageIntro from '@/components/ui/PageIntro'
import { SITE, SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms & Conditions – How This Site Works',
  description:
    'The terms for using GadgetErea: our content is editorial, we do not sell or ship products, purchases happen on Amazon or another retailer, and prices and specifications can change.',
  alternates: { canonical: '/terms' },
  robots: { index: true, follow: true },
  openGraph: {
    siteName: SITE.brand,
    type: 'website',
    url: `${SITE_URL}/terms`,
    title: 'Terms & Conditions | GadgetErea',
    description:
      'How GadgetErea works: editorial content, affiliate links, and purchases completed on third-party retailers.',
  },
}

const UPDATED = '29 November 2026'

export default function TermsPage() {
  return (
    <>
      <Breadcrumb crumbs={[{ label: 'Terms & Conditions' }]} />
      <div className="category-seo-head">
        <PageIntro
          title="Terms & Conditions"
          description={`The rules for using ${SITE.brand}, and what we do and do not provide.`}
        />
      </div>

      <section className="legal container">
        <div className="legal-body">
          <p className="legal-meta">Last updated: {UPDATED}</p>

          <p>
            These terms apply to your use of {SITE.domain}, operated by{' '}
            {SITE.brand}. By using the site you accept them. If you do not agree,
            please stop using the site.
          </p>

          <h2>1. What this website is</h2>
          <p>
            {SITE.brand} is an independent technology publication. We research
            consumer electronics and gadgets, publish buying guides, comparison
            articles and news, and link to retailers where those products can be
            bought. The content is informational and editorial. It is not
            professional, financial or safety advice, and it is not a substitute
            for the manufacturer&apos;s own instructions and documentation.
          </p>

          <h2>2. We do not sell or fulfil products</h2>
          <p>
            We are not a shop. {SITE.brand} does not sell products, take
            payments, process orders, ship or deliver goods, arrange warranty
            service, or handle returns. When you click a buy link you leave this
            site and complete the purchase with a third-party retailer — usually
            Amazon. That retailer is the seller of record.
          </p>
          <p>
            Payment, pricing, shipping, delivery times, order tracking,
            cancellations, returns, refunds and warranty service are all provided
            by that retailer under its own terms and policies. Any question about
            an order must be raised with the retailer you bought from, not with
            us. We never see or store your payment card details.
          </p>

          <h2>3. Affiliate relationships</h2>
          <p>
            {SITE.amazonDisclosure} When you buy through an affiliate link we may
            earn a commission. This does not change the price you pay. Affiliate
            relationships never determine which products we cover or what we say
            about them, and we disclose them on every page that carries such a
            link.
          </p>

          <h2>4. Prices and availability</h2>
          <p>
            Prices, discounts, stock levels and bundles change constantly and are
            controlled by the retailer, not by us. Any price shown on this site is
            the price we recorded when we last checked the listing, and it may
            already be out of date. Where a price could not be confirmed we show
            no price at all. Always confirm the current price and availability on
            the retailer&apos;s product page before buying.
          </p>

          <h2>5. Product information and accuracy</h2>
          <p>
            Specifications, features and claims are taken from the
            manufacturer&apos;s or retailer&apos;s published information and from
            our own research, and we cite what we can. We aim to be accurate but
            cannot guarantee that every detail is complete or current, and
            manufacturers sometimes change specifications without notice. Verify
            anything critical — compatibility, dimensions, power requirements,
            warranty terms — on the manufacturer&apos;s or retailer&apos;s page
            before purchase.
          </p>
          <p>
            Where we have not physically tested a product we say so in the
            article. Our guides distinguish between what a manufacturer claims
            and what independent testing or documented specifications show.
          </p>

          <h2>6. Third-party links and websites</h2>
          <p>
            This site links to external websites, including retailers,
            manufacturers and news sources. We do not control those sites and are
            not responsible for their content, products, security or privacy
            practices. Following an external link is at your own risk, and the
            destination site&apos;s terms and privacy policy apply once you are
            there.
          </p>

          <h2>7. Intellectual property</h2>
          <p>
            The articles, guides, layout and branding on this site belong to{' '}
            {SITE.brand} and may not be copied or republished without permission,
            apart from short quotations with a link back to the original page.
            Product names, logos and photographs belong to their respective
            owners and are used for identification and commentary. If you believe
            something on this site infringes your rights, contact us and we will
            review it.
          </p>

          <h2>8. Acceptable use</h2>
          <p>
            You agree not to misuse the site: not to attempt to gain unauthorised
            access to it or its data, not to scrape or republish it at scale, not
            to post unlawful or abusive content through our forms, and not to
            interfere with its normal operation. We may restrict access where
            these terms are broken.
          </p>

          <h2>9. Your submissions</h2>
          <p>
            If you send us a message, subscribe to the newsletter or create an
            account, you confirm the details are yours and accurate. How we handle
            that information is described in our{' '}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>

          <h2>10. Limitation of liability</h2>
          <p>
            The site and its content are provided &ldquo;as is&rdquo;. To the
            extent permitted by law, {SITE.brand} is not liable for any loss
            arising from reliance on our content, from a product you bought from a
            third-party retailer, from a price or specification that changed, or
            from the site being unavailable. Nothing in these terms limits
            liability that cannot lawfully be limited.
          </p>

          <h2>11. Changes to these terms</h2>
          <p>
            We may update these terms as the site changes. The current version is
            always on this page, with the date shown above. Continuing to use the
            site after a change means you accept the updated terms.
          </p>

          <h2>12. Contact</h2>
          <p>
            Questions about these terms? Email{' '}
            <a href="mailto:info@gadgeterea.com">info@gadgeterea.com</a> or use the{' '}
            <Link href="/contact">contact form</Link>.
          </p>
        </div>
      </section>
    </>
  )
}

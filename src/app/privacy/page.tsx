export const revalidate = 21600

import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import PageIntro from '@/components/ui/PageIntro'
import ConsentSettings from '@/components/ConsentSettings'
import { SITE, SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy – Cookies, Ads & Your Data',
  description:
    'How GadgetErea uses cookies, Google AdSense, the Meta Pixel and analytics, what we collect from newsletter signups, the contact form and accounts, and the choices you have.',
  alternates: { canonical: '/privacy' },
  robots: { index: true, follow: true },
  openGraph: {
    siteName: SITE.brand,
    type: 'website',
    url: `${SITE_URL}/privacy`,
    title: 'Privacy Policy | GadgetErea',
    description:
      'How GadgetErea uses cookies, advertising, analytics and the personal data you send us.',
  },
}

const UPDATED = '30 November 2026'

export default function PrivacyPage() {
  return (
    <>
      <Breadcrumb crumbs={[{ label: 'Privacy Policy' }]} />
      <div className="category-seo-head">
        <PageIntro
          title="Privacy Policy"
          description={`How ${SITE.brand} handles cookies, advertising, analytics and the information you send us.`}
        />
      </div>

      <section className="legal container">
        <div className="legal-body">
          <p className="legal-meta">Last updated: {UPDATED}</p>

          <p>
            {SITE.brand} ({SITE.domain}) is an independent technology publication
            and product-discovery site. We do not sell products ourselves: every
            purchase is completed on Amazon or another retailer, and that
            retailer&apos;s own privacy policy then applies. This page explains
            what this website itself collects, why, and the choices you have.
          </p>

          <h2>Who we are</h2>
          <p>
            {SITE.brand} publishes buying guides, product research and gadget
            news. For any privacy question, or to ask us to access or delete
            information you have sent us, email{' '}
            <a href="mailto:info@gadgeterea.com">info@gadgeterea.com</a>. You can
            also use our <Link href="/contact">contact page</Link>. This policy
            covers {SITE.domain} only — not Amazon, and not any other site we
            link to.
          </p>

          <h2>Cookies and similar technologies</h2>
          <p>
            A cookie is a small file a site stores in your browser. We and our
            providers also use browser local storage, which works in a similar
            way but stays on your device. The categories in use on this site are:
          </p>
          <ul>
            <li>
              <strong>Essential / functional.</strong> Your shopping cart, your
              signed-in account session, your newsletter subscription
              preference and your advertising-consent choice are stored in your
              browser&apos;s local storage so the site keeps working as you move
              between pages and remembers what you agreed to. Clearing your
              browser storage removes them.
            </li>
            <li>
              <strong>Analytics.</strong> A randomly generated session identifier
              is stored in local storage so repeat page views in one visit can be
              grouped. See &ldquo;Analytics&rdquo; below.
            </li>
            <li>
              <strong>Advertising.</strong> Google AdSense and the Meta Pixel set
              their own cookies and identifiers when ads or measurement code
              load. See the next two sections.
            </li>
          </ul>

          <h2>Google AdSense and advertising cookies</h2>
          <p>
            This site is supported by advertising served through Google AdSense.
            Google and its partners use cookies to serve ads based on your prior
            visits to this and other websites. Google&apos;s use of advertising
            cookies enables it and its partners to serve ads to you based on your
            visit to this site and/or other sites on the Internet.
          </p>
          <p>
            You can opt out of personalised advertising by visiting{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ads Settings
            </a>
            . You can also opt out of some third-party vendors&apos; use of
            cookies for personalised advertising at{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
            >
              aboutads.info/choices
            </a>
            . Google explains how it uses information from sites that use its
            services at{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
            >
              How Google uses information from sites or apps that use our
              services
            </a>
            .
          </p>
          <p>
            Where the law requires it, ads are served on a non-personalised
            basis, which means they are selected from contextual information
            (such as the page you are reading) rather than from a profile of your
            browsing history. You can also review and change your ad
            personalisation choices in the Google Ad Settings page linked above
            at any time.
          </p>

          <h2>Meta Pixel</h2>
          <p>
            We use the Meta Pixel to measure how our articles and product pages
            perform and to understand which content leads readers to Amazon.
            When it loads, Meta may set its own cookies (for example{' '}
            <code>_fbp</code>) and receive the page address, the product or
            article you viewed, your browser and device type, and, if you
            subscribe to our newsletter, a hashed form of your email address used
            for ad measurement matching. Meta acts as an independent controller
            for that data; see the{' '}
            <a
              href="https://www.facebook.com/privacy/policy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Meta Privacy Policy
            </a>
            . You can control Meta ad personalisation in your Facebook ad
            settings.
          </p>

          <h2>Consent, and how to change your choice</h2>
          <p>
            Visitors in the European Economic Area, the United Kingdom and
            Switzerland see Google&apos;s consent message before advertising
            cookies load. It is also where you choose whether ads may be
            personalised and whether measurement cookies may be set. In those
            regions the Meta Pixel stays switched off until you accept: it is
            loaded only after a grant, and it is not replayed from anything
            recorded earlier.
          </p>
          <p>
            To decide whether a prompt is needed at all, this site stores a
            one-word region flag in a first-party cookie named{' '}
            <code>geo_region</code> for one day — just &ldquo;eea&rdquo; or
            &ldquo;other&rdquo;. It holds no city, address or precise location,
            and it is set from the country your request already carries.
          </p>
          <p>
            You can change your mind at any time. Use the button below to reopen
            Google&apos;s message, where your choice takes effect immediately. If
            the message is not offered in your region, the button withdraws this
            site&apos;s stored advertising consent and deletes Meta&apos;s
            cookies instead. Clearing your browser storage has the same effect on
            the consent record this site keeps.
          </p>
          <ConsentSettings />

          <h2>Analytics</h2>
          <p>
            We run our own first-party analytics, stored in a Supabase database
            that we control; we do not load Google Analytics on this site. It
            records page views, the path of the page or product or article you
            viewed, referring site, approximate device and browser type, scroll
            depth and time on page, and interactions such as product clicks,
            &ldquo;Buy on Amazon&rdquo; clicks, searches and newsletter or
            contact-form submissions. A random session identifier held in your
            browser&apos;s local storage links the events of one visit; it is not
            your name or email address. Aggregate reports are viewed only by the
            site&apos;s administrator.
          </p>

          <h2>Newsletter</h2>
          <p>
            If you subscribe, we store the email address you enter, the page or
            form you subscribed from, and — where your browser sends it — your
            country and city as reported by our hosting provider. If you provide
            a name or phone number in a signup form, we store those too. We use
            this only to send the newsletter you asked for and to understand
            which content readers want. To unsubscribe or have your details
            deleted, email{' '}
            <a href="mailto:info@gadgeterea.com">info@gadgeterea.com</a>.
          </p>

          <h2>Contact form</h2>
          <p>
            The contact form asks for your name, email address, a subject and
            your message. We store them in our database so we can reply and keep a
            record of the conversation. Please do not send payment details or
            other sensitive information through the form.
          </p>

          <h2>Accounts</h2>
          <p>
            If you register, we store your name, email address, phone number if
            you provide one, your newsletter preference and a hashed form of your
            password — never the password itself. Your sign-in session is kept in
            your browser&apos;s local storage until you sign out or clear it. You
            can ask us to delete your account at any time by emailing us.
          </p>

          <h2>Affiliate links and external stores</h2>
          <p>
            Many links on this site are Amazon Associates links. When you click
            one, Amazon receives the request and may set cookies to attribute the
            visit to us; {SITE.brand} earns a commission on qualifying purchases
            at no extra cost to you. Amazon&apos;s own privacy notice governs what
            happens after you leave this site. The same applies to any other
            retailer we link to. We never receive your payment details.
          </p>

          <h2>How long we keep information</h2>
          <p>
            Newsletter subscriptions, contact messages and account records are
            kept until you ask us to delete them or until they are no longer
            needed to provide the service. Analytics events are kept in
            aggregated and event form for reporting and are periodically pruned.
            Cart contents and other browser-stored preferences stay on your
            device until you clear them.
          </p>

          <h2>How we protect information</h2>
          <p>
            The site is served over HTTPS, access to the database is restricted to
            server-side code using private credentials, passwords are stored
            hashed, and administrative reports are behind authentication. No
            system is perfectly secure, so please avoid sending sensitive
            personal information through forms on this site.
          </p>

          <h2>Your choices and rights</h2>
          <p>
            Depending on where you live, you may have the right to ask what
            personal information we hold about you, to have it corrected or
            deleted, to object to certain processing, or to withdraw consent to
            marketing email. To exercise any of these, email{' '}
            <a href="mailto:info@gadgeterea.com">info@gadgeterea.com</a> and we
            will respond within a reasonable period. You can also block or delete
            cookies in your browser settings; blocking advertising cookies does
            not stop you reading the site.
          </p>

          <h2>Children</h2>
          <p>
            This site is written for a general adult audience and is not directed
            at children. We do not knowingly collect personal information from
            children. If you believe a child has sent us information, contact us
            and we will delete it.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            We will update this page when our practices change and revise the
            &ldquo;last updated&rdquo; date above. Material changes will be
            reflected here before they take effect.
          </p>

          <p>
            See also our <Link href="/terms">Terms &amp; Conditions</Link>.
          </p>
        </div>
      </section>
    </>
  )
}

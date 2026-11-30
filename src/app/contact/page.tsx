export const revalidate = 21600

import type { Metadata } from 'next'
import ContactForm from '@/components/ContactForm'
import SocialIcon from '@/components/SocialIcon'
import Breadcrumb from '@/components/ui/Breadcrumb'
import PageIntro from '@/components/ui/PageIntro'
import type { PlatformKey } from '@/lib/socials'

export const metadata: Metadata = {
  title: 'Contact GadgetErea – Inquiries & Corrections',
  description:
    'Contact GadgetErea by email, phone or WhatsApp about our guides, a product we covered, a correction or a partnership. Every message reaches our inbox.',
  alternates: { canonical: '/contact' },
  openGraph: {
    siteName: 'GadgetErea',
    type: 'website',
    url: 'https://www.gadgeterea.com/contact',
    title: 'Contact GadgetErea – Inquiries & Corrections',
    description:
      'Contact GadgetErea about our guides, a product we covered, a correction or a partnership. Every message reaches our inbox.',
    images: [
      {
        url: '/images/blog/best-tech-gifts-under-50.webp',
        width: 1200,
        height: 675,
        alt: 'GadgetErea - trending gadgets and the best Amazon finds',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact GadgetErea – Inquiries & Corrections',
    description:
      'Contact GadgetErea about our guides, a product we covered, a correction or a partnership. Every message reaches our inbox.',
    images: ['/images/blog/best-tech-gifts-under-50.webp'],
  },
}

const PHONE_DISPLAY = '01746374416'
const PHONE_E164 = '8801746374416'

const CHANNELS = [
  {
    icon: '📞',
    title: 'Phone',
    detail: PHONE_DISPLAY,
    note: 'Call or text',
    href: `tel:${PHONE_DISPLAY}`,
  },
  {
    icon: '💬',
    title: 'WhatsApp',
    detail: `+${PHONE_E164}`,
    note: 'Chat on WhatsApp',
    href: `https://wa.me/${PHONE_E164}`,
  },
  {
    icon: '✉️',
    title: 'Email',
    detail: 'info@gadgeterea.com',
    note: 'Email us',
    href: 'mailto:info@gadgeterea.com',
  },
]

const CONTACT_SOCIALS: PlatformKey[] = ['facebook', 'instagram', 'whatsapp', 'youtube', 'pinterest']

export default function ContactPage() {
  return (
    <>
      <div className="category-seo-head">
        <Breadcrumb crumbs={[{ label: 'Contact' }]} />
        <PageIntro
          title="Contact GadgetErea"
          description="A question about a guide, a product we covered, or something that needs correcting? Send it through the form below."
        />
      </div>
      <section className="contact container">
        <div className="contact-layout">
          <ContactForm />

          <aside className="contact-info">
            <h3>Get in Touch</h3>
            <div className="contact-channels">
              {CHANNELS.map((channel) => {
                const card = (
                  <>
                    <span className="feature-icon">{channel.icon}</span>
                    <div>
                      <h4>{channel.title}</h4>
                      <p className="channel-detail">{channel.detail}</p>
                      <small>{channel.note}</small>
                    </div>
                  </>
                )
                return channel.href ? (
                  <a
                    className="channel-card"
                    key={channel.title}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {card}
                  </a>
                ) : (
                  <div className="channel-card" key={channel.title}>
                    {card}
                  </div>
                )
              })}
            </div>
            <div className="contact-socials" aria-label="Social media">
              {CONTACT_SOCIALS.map((platform) => (
                <SocialIcon key={platform} platform={platform} />
              ))}
            </div>
            <p className="contact-note">
              Buying on Amazon? Order status, delivery, returns and warranty are
              handled by Amazon — we can’t see or change an order. For anything
              about this site, contact us above.
            </p>
          </aside>
        </div>
      </section>
    </>
  )
}

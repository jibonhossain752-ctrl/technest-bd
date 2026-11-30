import Link from 'next/link'
import SocialIcon from './SocialIcon'
import type { PlatformKey } from '@/lib/socials'
import { LOGO_ALT } from '@/lib/imageAlt'

const SHOP_LINKS = [
  { label: 'Laptops & PCs', href: '/shop/laptops' },
  { label: 'Smartphones', href: '/shop/smartphones' },
  { label: 'Audio & Wearables', href: '/shop/audio-wearables' },
  { label: 'Gaming Gear', href: '/shop/gaming' },
  { label: 'Accessories', href: '/shop/accessories' },
  { label: 'Cameras', href: '/shop/cameras' },
  { label: 'Smart Home', href: '/shop/smart-home' },
]

const SUPPORT_LINKS = [
  { label: 'Quick Look', href: '/quick-look' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Blog', href: '/blog' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
]

const ACCOUNT_LINKS = [
  { label: 'My Account', href: '/account' },
  { label: 'Login', href: '/login' },
  { label: 'Register', href: '/register' },
  { label: 'Cart', href: '/cart' },
]

const FOOTER_SOCIALS: PlatformKey[] = ['facebook', 'instagram', 'whatsapp', 'youtube', 'pinterest']

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/gadgeterea-logo.webp"
              alt={LOGO_ALT}
              width={106}
              height={36}
              className="logo-img"
              loading="lazy"
            />
          </Link>
          <p>
            Independent gadget research and Amazon finds. We publish buying
            guides and link to the retailer — purchases, delivery and returns
            are handled by the seller.
          </p>
          <p className="footer-disclosure">
            As an Amazon Associate I earn from qualifying purchases.
          </p>
          <div className="socials">
            {FOOTER_SOCIALS.map((platform) => (
              <SocialIcon key={platform} platform={platform} trackLocation="footer" />
            ))}
          </div>
        </div>
        <div className="footer-col">
          <h3>Shop</h3>
          <ul>
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h3>Support</h3>
          <ul>
            {SUPPORT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h3>Account</h3>
          <ul>
            {ACCOUNT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>
            &copy; 2026 GadgetErea. All rights reserved. GadgetErea is an
            independent publisher and does not sell products directly.{' '}
            <Link href="/privacy">Privacy</Link> ·{' '}
            <Link href="/terms">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

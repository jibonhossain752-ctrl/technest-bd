import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartProvider'
import { AuthProvider } from '@/context/AuthProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import MobileBottomNav from '@/components/MobileBottomNav'
import Toast from '@/components/Toast'
import ScrollToTop from '@/components/ScrollToTop'
import AnalyticsBootstrap from '@/components/AnalyticsBootstrap'
import MetaPixel from '@/components/MetaPixel'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.gadgeterea.com'),
  title: {
    default: 'GadgetErea | Gadget Reviews, Amazon Finds & Buying Guides',
    template: '%s | GadgetErea',
  },
  description:
    'GadgetErea researches trending gadgets and the best Amazon finds — independent buying guides, spec sheets and honest pricing. Purchases complete on Amazon.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/android-chrome-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/android-chrome-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'GadgetErea',
    locale: 'en_US',
    url: 'https://www.gadgeterea.com',
    title: 'GadgetErea | Gadget Reviews, Amazon Finds & Buying Guides',
    description:
      'GadgetErea researches trending gadgets and the best Amazon finds — independent buying guides, spec sheets and honest pricing. Purchases complete on Amazon.',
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
    title: 'GadgetErea | Gadget Reviews, Amazon Finds & Buying Guides',
    description:
      'GadgetErea researches trending gadgets and the best Amazon finds — independent buying guides, spec sheets and honest pricing. Purchases complete on Amazon.',
    images: ['/images/blog/best-tech-gifts-under-50.webp'],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* Google AdSense site verification.
            React 19 hoists an async script with a src into the document head and
            de-duplicates it, so this is the exact AdSense snippet Google supplies
            (async, with its client id) rendered once in <head> on every page.
            `async` keeps it off the critical path, as the site's third-party
            script rule requires; no ad units are created by this tag. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8171069652108687"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://connect.facebook.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="//connect.facebook.net" />
        {/* Warm the TLS connection to AdSense's script host. This only hints at
            the connection; the async loader itself is unchanged, so ads load
            exactly as before. */}
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <ScrollToTop />
            <main>{children}</main>
            <Footer />
            <MobileBottomNav />
            <Toast />
            <AnalyticsBootstrap />
            {/* Loads with the page (still afterInteractive-equivalent: no
                render-blocking script, appears nothing in the initial HTML) but
                only initialises the pixel after a consent decision. For visitors
                in the EEA, UK and Switzerland it stays silent until they accept
                via Google's consent message (see src/components/MetaPixel.tsx). */}
            <MetaPixel />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}

import '@/src/styles/globals.css';
import Providers from './providers';
import Navbar from '@/src/components/layout/Navbar';
import Footer from '@/src/components/layout/Footer';
import CartDrawer from '@/src/components/cart/CartDrawer';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'SmartNest Kenya | Fashion, Electronics, Phones & Home',
    template: '%s | SmartNest Kenya',
  },
  description:
    'Shop fashion, electronics, phones, laptops, beauty and home essentials in Kenya. New arrivals, weekly deals, cash on delivery and fast Nairobi delivery.',
  applicationName: 'SmartNest',
  keywords: [
    'online shopping Kenya',
    'fashion Kenya',
    'electronics Kenya',
    'phones Kenya',
    'laptops Kenya',
    'home essentials Kenya',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'SmartNest',
    locale: 'en_KE',
    url: siteUrl,
    title: 'SmartNest Kenya | Fashion, Electronics, Phones & Home',
    description:
      'Shop fashion, electronics, phones, laptops, beauty and home essentials in Kenya.',
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200&q=80'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SmartNest Kenya | Fashion, Electronics, Phones & Home',
    description:
      'Shop fashion, electronics, phones, laptops, beauty and home essentials in Kenya.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/icon.svg',
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#059669',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="antialiased text-gray-900 bg-gray-50">
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <CartDrawer />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}

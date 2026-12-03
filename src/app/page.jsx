import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import HomePage from '@/src/views/HomePage';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';

export const revalidate = 60;

export const metadata = {
  title: 'SmartNest Kenya | Fashion, Electronics, Phones & Home',
  description:
    'Shop fashion, electronics, phones, laptops, beauty and home essentials in Kenya. New arrivals, weekly deals, cash on delivery and fast Nairobi delivery.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SmartNest Kenya | Fashion, Electronics, Phones & Home',
    description:
      'Shop fashion, electronics, phones, laptops, beauty and home essentials in Kenya.',
    url: '/',
    type: 'website',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'SmartNest',
      url: siteUrl,
      telephone: '+254738119756',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Nairobi',
        addressCountry: 'KE',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+254738119756',
        contactType: 'customer service',
        areaServed: 'KE',
        availableLanguage: ['en', 'sw'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'SmartNest',
      publisher: { '@id': `${siteUrl}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default async function Page() {
  const [categories, newArrivals, deals, featured, fashion] = await Promise.all([
    fetchQuery(api.categories.getAll, {}),
    fetchQuery(api.products.getNewArrivals, { limit: 8 }),
    fetchQuery(api.products.getDeals, { limit: 8 }),
    fetchQuery(api.products.getAll, { limit: 8 }),
    fetchQuery(api.products.getClothingRail, { limit: 60 }),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <HomePage
        categories={categories}
        newArrivals={newArrivals}
        deals={deals}
        featured={featured}
        fashion={fashion}
      />
    </>
  );
}

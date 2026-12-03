import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import ClothingRack from '@/src/components/rack/ClothingRack';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';

export const revalidate = 60;

export const metadata = {
  title: 'Interactive Clothing Rack | Shop Shirts, Pants & Jackets',
  description:
    'Browse SmartNest clothing rails for shirts, t-shirts, pants, jeans, jackets, hoodies and dresses. Lift a garment off the rail, turn it around, pick a size and add it to your cart.',
  alternates: { canonical: '/rack' },
  openGraph: {
    title: 'Interactive Clothing Rack | SmartNest Kenya',
    description:
      'Shop shirts, t-shirts, pants, jeans, jackets, hoodies and dresses on SmartNest Kenya. Pick a piece off the rail and see it up close.',
    url: '/rack',
    type: 'website',
  },
};

export default async function Page() {
  const { groups } = await fetchQuery(api.racks.getRack, {});
  const products = groups.flatMap((group) => group.products);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Interactive Clothing Rack',
        description:
          'Shop Kenyan fashion on an interactive clothing rack with shirts, t-shirts, pants, jeans, jackets, hoodies and dresses.',
        url: `${siteUrl}/rack`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Clothing Rack',
            item: `${siteUrl}/rack`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Clothing on the SmartNest rack',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 30).map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: product.name,
          url: `${siteUrl}/product/${product.slug || product._id}`,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <ClothingRack groups={groups} />
    </>
  );
}

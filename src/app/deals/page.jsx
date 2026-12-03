import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';
import ProductCard from '@/src/components/product/ProductCard';
import { BadgePercent } from 'lucide-react';

export const revalidate = 60;

export const metadata = {
  title: 'Deals & Offers',
  description:
    'Shop weekly deals and discounts on fashion, electronics, phones, laptops and home products at SmartNest Kenya.',
  alternates: { canonical: '/deals' },
  openGraph: {
    title: 'Deals & Offers | SmartNest Kenya',
    description: 'Weekly discounts on fashion, electronics and home products.',
    url: '/deals',
  },
};

export default async function Page() {
  const products = await fetchQuery(api.products.getDeals, { limit: 60 });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-2">
        <BadgePercent className="h-6 w-6 text-emerald-700" />
        <h1 className="text-3xl font-bold text-gray-900">Deals & Offers</h1>
      </div>
      <p className="text-gray-600 mb-8">
        Save on selected products while stock lasts.
      </p>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <p className="text-gray-700 font-medium mb-2">No active deals right now.</p>
          <Link href="/products" className="text-emerald-700 font-semibold hover:underline">
            Browse all products
          </Link>
        </div>
      )}
    </div>
  );
}

import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import ProductsPage from '@/src/views/ProductsPage';

export const revalidate = 60;

export const metadata = {
  title: 'All Products',
  description:
    'Browse fashion, electronics, phones, laptops, beauty, baby and home products at SmartNest Kenya.',
  alternates: { canonical: '/products' },
  openGraph: {
    title: 'All Products | SmartNest Kenya',
    description: 'Browse fashion, electronics, phones, laptops and home products in Kenya.',
    url: '/products',
  },
};

export default async function Page() {
  const [products, categories] = await Promise.all([
    fetchQuery(api.products.getAll, { limit: 200 }),
    fetchQuery(api.categories.getAll, {}),
  ]);
  return <ProductsPage products={products} categories={categories} />;
}

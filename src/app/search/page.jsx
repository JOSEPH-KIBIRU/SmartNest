import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import SearchPage from '@/src/views/SearchPage';

export const metadata = {
  title: 'Search Products',
  description: 'Search products at SmartNest Kenya.',
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : '';
  const results = query
    ? await fetchQuery(api.products.search, { query })
    : [];

  return <SearchPage query={query} results={results} />;
}

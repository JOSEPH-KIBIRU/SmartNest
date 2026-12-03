import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import CategoryPage from '@/src/views/CategoryPage';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';

export const revalidate = 60;

const getCategory = cache(async (slug) =>
  fetchQuery(api.categories.getBySlug, { slug }),
);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: 'Category not found' };

  const title = category.metaTitle || category.name;
  const description =
    category.metaDescription ||
    category.description ||
    `Shop ${category.name.toLowerCase()} online in Kenya.`;

  return {
    title,
    description,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: { title, description, url: `/category/${category.slug}`, type: 'website' },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const [{ products }, categories] = await Promise.all([
    fetchQuery(api.products.getByCategorySlug, { slug, limit: 200 }),
    fetchQuery(api.categories.getAll, {}),
  ]);

  const children = categories.filter((item) => item.parentId === category._id);
  const parent = category.parentId
    ? categories.find((item) => item._id === category.parentId) || null
    : null;

  const description =
    category.metaDescription || category.description || category.name;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: category.metaTitle || category.name,
        description,
        url: `${siteUrl}/category/${category.slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          ...(parent
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: parent.name,
                  item: `${siteUrl}/category/${parent.slug}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: parent ? 3 : 2,
            name: category.name,
            item: `${siteUrl}/category/${category.slug}`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: category.name,
        numberOfItems: products.length,
        itemListElement: products.slice(0, 24).map((product, index) => ({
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <CategoryPage
        category={category}
        products={products}
        children={children}
        parent={parent}
      />
    </>
  );
}

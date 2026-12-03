import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import ProductDetailPage from '@/src/views/ProductDetailPage';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';

export const revalidate = 60;

const getProduct = cache(async (slug) =>
  fetchQuery(api.products.getBySlugOrId, { slugOrId: slug }),
);

function productDescription(product) {
  return (
    product.metaDescription ||
    `${product.description}`.replace(/\s+/g, ' ').slice(0, 155)
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Bidhaa haipatikani' };

  const title = product.metaTitle || product.name;
  const description = productDescription(product);
  const path = `/product/${product.slug || product._id}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'website',
      images: product.images?.[0] ? [product.images[0]] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [categories, relatedProducts] = await Promise.all([
    fetchQuery(api.categories.getAll, {}),
    fetchQuery(api.products.getAll, {
      categoryId: product.categoryId,
      limit: 6,
    }),
  ]);

  const category =
    categories.find((item) => item._id === product.categoryId) || null;
  const related = relatedProducts.filter((item) => item._id !== product._id);
  const productUrl = `${siteUrl}/product/${product.slug || product._id}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${productUrl}#product`,
        name: product.name,
        image: product.images,
        description: product.description,
        sku: product._id,
        brand: { '@type': 'Brand', name: product.brand || 'SmartNest' },
        ...(category ? { category: category.name } : {}),
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'KES',
          price: product.price,
          availability:
            product.inventory > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: `https://schema.org/${
            product.condition === 'refurbished'
              ? 'RefurbishedCondition'
              : product.condition === 'used'
                ? 'UsedCondition'
                : 'NewCondition'
          }`,
          seller: { '@type': 'Organization', name: 'SmartNest' },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Nyumbani', item: siteUrl },
          ...(category
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: category.nameSwahili,
                  item: `${siteUrl}/category/${category.slug}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: category ? 3 : 2,
            name: product.name,
            item: productUrl,
          },
        ],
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
      <ProductDetailPage
        product={product}
        category={category}
        related={related}
      />
    </>
  );
}

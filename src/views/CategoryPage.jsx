import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';

const RACK_SLUGS = new Set([
  'shirts',
  't-shirts',
  'pants',
  'jeans',
  'jackets',
  'hoodies',
  'dresses',
]);

export default function CategoryPage({
  category,
  products = [],
  children = [],
  parent = null,
}) {
  if (!category) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        <span>/</span>
        {parent && (
          <>
            <Link href={`/category/${parent.slug}`} className="hover:text-emerald-700">
              {parent.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-700">{category.name}</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
        {category.description && (
          <p className="text-gray-600 mt-2 max-w-3xl">{category.description}</p>
        )}
        {RACK_SLUGS.has(category.slug) && (
          <Link
            href="/rack"
            className="mt-4 inline-flex items-center rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            Open the interactive rack
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {children.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {children.map((child) => (
            <Link
              key={child._id}
              href={`/category/${child.slug}`}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}

      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        Products in {category.name}
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        {products.length} {products.length === 1 ? 'product' : 'products'}
      </p>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-700 font-medium mb-2">
            {category.name} products are coming soon.
          </p>
          <p className="text-gray-500 mb-5">
            Contact us for current stock, prices and product recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="https://wa.me/254738119756"
              className="inline-flex items-center justify-center px-5 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800"
            >
              Ask on WhatsApp
            </a>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-5 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
            >
              Browse all products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

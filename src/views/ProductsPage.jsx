'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import ProductCard from '../components/product/ProductCard';
import { SlidersHorizontal } from 'lucide-react';

export default function ProductsPage({ products = [], categories = [] }) {
  const [priceRange, setPriceRange] = useState(500000);
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const topLevel = categories.filter((category) => !category.parentId);

  const filtered = useMemo(() => {
    const next = products.filter((product) => product.price <= priceRange);
    if (sort === 'price-asc') return [...next].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...next].sort((a, b) => b.price - a.price);
    if (sort === 'name') return [...next].sort((a, b) => a.name.localeCompare(b.name));
    return [...next].sort((a, b) => b.createdAt - a.createdAt);
  }, [products, priceRange, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
          <p className="text-sm text-gray-500 mt-1">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
          <div className="bg-white p-4 rounded-xl border border-gray-200 mb-4">
            <h2 className="font-semibold mb-3">Categories</h2>
            <ul className="space-y-1 text-sm">
              {topLevel.map((category) => (
                <li key={category._id}>
                  <Link href={`/category/${category.slug}`} className="block py-1 text-gray-700 hover:text-emerald-700 font-medium">
                    {category.name}
                  </Link>
                  <ul className="ml-3 border-l border-gray-100 pl-3 space-y-1 mb-2">
                    {categories
                      .filter((child) => child.parentId === category._id)
                      .slice(0, 8)
                      .map((child) => (
                        <li key={child._id}>
                          <Link href={`/category/${child.slug}`} className="block py-0.5 text-gray-500 hover:text-emerald-700">
                            {child.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200">
            <h2 className="font-semibold mb-3">Max Price</h2>
            <input
              type="range"
              min="0"
              max="500000"
              step="1000"
              value={priceRange}
              onChange={(event) => setPriceRange(parseInt(event.target.value, 10))}
              className="w-full accent-emerald-700"
            />
            <div className="flex justify-between text-sm text-gray-600 mt-2">
              <span>KSh 0</span><span>KSh {priceRange.toLocaleString()}</span>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex justify-end mb-4">
            <label className="text-sm text-gray-600 mr-2 self-center">Sort by</label>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {filtered.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">No products match your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}

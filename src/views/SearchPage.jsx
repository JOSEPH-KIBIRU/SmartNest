import React from 'react';
import ProductCard from '../components/product/ProductCard';
import { Search } from 'lucide-react';

export default function SearchPage({ query = '', results = [] }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
        <Search className="mr-2 h-6 w-6" /> Search results for "{query}"
      </h1>
      <p className="text-gray-600 mb-6">{results.length} {results.length === 1 ? 'product' : 'products'} found</p>
      {results.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {results.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-600 text-lg mb-2">No products found for "{query}"</p>
          <p className="text-gray-500">Try a different search term or browse all products.</p>
        </div>
      )}
    </div>
  );
}

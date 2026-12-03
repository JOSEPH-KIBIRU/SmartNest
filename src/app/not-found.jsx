import Link from 'next/link';
import { PackageSearch } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <PackageSearch className="mx-auto h-16 w-16 text-gray-300 mb-6" />
      <h1 className="text-3xl font-bold text-gray-900 mb-3">Page not found</h1>
      <p className="text-gray-600 mb-8">The page you requested does not exist or has moved.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/" className="px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800">
          Back to Home
        </Link>
        <Link href="/products" className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50">
          Browse Products
        </Link>
      </div>
    </div>
  );
}

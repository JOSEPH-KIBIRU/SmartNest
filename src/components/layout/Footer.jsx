import React from 'react';
import Link from 'next/link';
import { Store, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Store className="h-8 w-8 text-emerald-500" />
              <span className="text-xl font-bold text-white">SmartNest</span>
            </Link>
            <p className="text-sm text-gray-400">
              Fashion, electronics, computers and home essentials delivered across Kenya.
            </p>
            <p className="text-sm text-gray-400 mt-3">
              Cash on delivery · Nairobi and countrywide delivery
            </p>
          </div>

          <div>
            <h2 className="text-white font-semibold mb-4">Shop</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/new-arrivals" className="hover:text-emerald-400">New Arrivals</Link></li>
              <li><Link href="/deals" className="hover:text-emerald-400">Deals</Link></li>
              <li><Link href="/category/fashion" className="hover:text-emerald-400">Fashion</Link></li>
              <li><Link href="/category/electronics" className="hover:text-emerald-400">Electronics</Link></li>
              <li><Link href="/category/phones-tablets" className="hover:text-emerald-400">Phones & Tablets</Link></li>
              <li><Link href="/category/computers" className="hover:text-emerald-400">Computers & Laptops</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-white font-semibold mb-4">Categories</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/category/womens-clothing" className="hover:text-emerald-400">Women's Clothing</Link></li>
              <li><Link href="/category/mens-clothing" className="hover:text-emerald-400">Men's Clothing</Link></li>
              <li><Link href="/category/shoes" className="hover:text-emerald-400">Shoes</Link></li>
              <li><Link href="/category/home-kitchen" className="hover:text-emerald-400">Home & Kitchen</Link></li>
              <li><Link href="/category/beauty-health" className="hover:text-emerald-400">Beauty & Health</Link></li>
              <li><Link href="/category/baby-kids" className="hover:text-emerald-400">Baby & Kids</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-white font-semibold mb-4">Help</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/contact" className="hover:text-emerald-400">Contact Us</Link></li>
              <li><Link href="/guides" className="hover:text-emerald-400">Buying Guides</Link></li>
              <li><Link href="/category/laptop-repairs" className="hover:text-emerald-400">Laptop Repairs</Link></li>
              <li><Link href="/orders" className="hover:text-emerald-400">My Orders</Link></li>
            </ul>
            <ul className="space-y-3 text-sm mt-5">
              <li className="flex items-center"><Phone className="h-4 w-4 mr-2 text-emerald-500" /> +254 738 119 756</li>
              <li className="flex items-center"><Mail className="h-4 w-4 mr-2 text-emerald-500" /> support@smartnest.co.ke</li>
              <li className="flex items-center"><MapPin className="h-4 w-4 mr-2 text-emerald-500" /> Nairobi, Kenya</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-sm text-center text-gray-400">
          <p>© {new Date().getFullYear()} SmartNest. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

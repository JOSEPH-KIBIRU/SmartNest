import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  Sparkles,
  Shirt,
  Smartphone,
  Laptop,
  Tv,
  Home,
  Baby,
  ShoppingBag,
  Dumbbell,
  Car,
  Store,
  BadgePercent,
} from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import ClothingRail from '../components/home/ClothingRail';

const TOP_ICONS = {
  fashion: Shirt,
  electronics: Tv,
  'phones-tablets': Smartphone,
  computers: Laptop,
  'home-kitchen': Home,
  'beauty-health': Sparkles,
  'baby-kids': Baby,
  appliances: ShoppingBag,
  supermarket: Store,
  'sports-outdoors': Dumbbell,
  automotive: Car,
};

function ProductRow({ title, subtitle, href, products, linkLabel = 'View all' }) {
  if (!products || products.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-end justify-between mb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
        </div>
        <Link href={href} className="text-emerald-700 font-semibold text-sm hover:text-emerald-800 flex items-center gap-1">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {products.slice(0, 8).map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage({
  categories = [],
  newArrivals = [],
  deals = [],
  featured = [],
  fashion = [],
}) {
  const topLevel = categories.filter((category) => !category.parentId).slice(0, 11);

  return (
    <div className="bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-emerald-950 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 grid md:grid-cols-2 gap-10 items-center">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-5">
              <BadgePercent className="h-4 w-4 text-amber-400" />
              New arrivals and deals every week
            </p>
            <h1 className="text-4xl md:text-5xl font-bold leading-[1.1] mb-5">
              Shop Fashion, Electronics & Home in Kenya
            </h1>
            <p className="text-base md:text-lg text-white/75 mb-7 max-w-lg">
              Phones, laptops, clothing, shoes, beauty and home essentials. Cash on delivery,
              Nairobi same-day dispatch and countrywide courier delivery.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/new-arrivals" className="inline-flex items-center px-6 py-3 bg-emerald-700 text-white font-semibold rounded-lg hover:bg-emerald-500">
                Shop New Arrivals <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/deals" className="inline-flex items-center px-6 py-3 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100">
                View Deals
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                alt="Fashion shopping"
                fill
                priority
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="grid gap-3">
              <div className="relative aspect-square rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"
                  alt="Laptops and computers"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-square rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80"
                  alt="Smartphones"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-700"><Truck className="h-5 w-5 text-emerald-700" /> Free delivery from KSh 50,000</div>
          <div className="flex items-center gap-2 text-gray-700"><ShieldCheck className="h-5 w-5 text-emerald-700" /> Cash on delivery</div>
          <div className="flex items-center gap-2 text-gray-700"><Store className="h-5 w-5 text-emerald-700" /> Genuine products</div>
          <div className="flex items-center gap-2 text-gray-700"><Headphones className="h-5 w-5 text-emerald-700" /> WhatsApp support</div>
        </div>
      </section>

      {/* Category circles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Shop by Category</h2>
          <Link href="/products" className="text-emerald-700 font-semibold text-sm hover:text-emerald-800">All products</Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-3">
          {topLevel.map((category) => {
            const Icon = TOP_ICONS[category.slug] || ShoppingBag;
            return (
              <Link
                key={category._id}
                href={`/category/${category.slug}`}
                className="group flex flex-col items-center gap-2 bg-white border border-gray-200 rounded-xl p-3 hover:border-emerald-400 hover:shadow-sm transition"
              >
                <span className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-gray-800 text-center leading-tight group-hover:text-emerald-700">
                  {category.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="bg-white border-y border-gray-100">
        <ProductRow
          title="Deals of the Week"
          subtitle="Limited-time savings across the store"
          href="/deals"
          products={deals}
          linkLabel="All deals"
        />
      </div>

      <div className="bg-gray-50">
        <ProductRow
          title="New Arrivals"
          subtitle="The latest products added to SmartNest"
          href="/new-arrivals"
          products={newArrivals}
        />
      </div>

      <ClothingRail products={fashion} />

      {/* Category banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/category/fashion" className="relative block h-56 rounded-2xl overflow-hidden group">
            <Image src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&q=80" alt="Fashion" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <div className="absolute bottom-0 p-6 text-white">
              <h2 className="text-2xl font-bold mb-1">Fashion</h2>
              <p className="text-white/80 text-sm mb-2">Women, men, kids, shoes and bags</p>
              <span className="text-emerald-300 text-sm font-semibold inline-flex items-center">Shop fashion <ArrowRight className="ml-1 h-4 w-4" /></span>
            </div>
          </Link>
          <Link href="/category/electronics" className="relative block h-56 rounded-2xl overflow-hidden group">
            <Image src="https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=1200&q=80" alt="Electronics" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <div className="absolute bottom-0 p-6 text-white">
              <h2 className="text-2xl font-bold mb-1">Electronics</h2>
              <p className="text-white/80 text-sm mb-2">TVs, audio, cameras and gaming</p>
              <span className="text-emerald-300 text-sm font-semibold inline-flex items-center">Shop electronics <ArrowRight className="ml-1 h-4 w-4" /></span>
            </div>
          </Link>
          <Link href="/category/home-kitchen" className="relative block h-56 rounded-2xl overflow-hidden group">
            <Image src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80" alt="Home and kitchen" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <div className="absolute bottom-0 p-6 text-white">
              <h2 className="text-2xl font-bold mb-1">Home & Kitchen</h2>
              <p className="text-white/80 text-sm mb-2">Cookware, appliances and decor</p>
              <span className="text-emerald-300 text-sm font-semibold inline-flex items-center">Shop home <ArrowRight className="ml-1 h-4 w-4" /></span>
            </div>
          </Link>
        </div>
      </section>

      <div className="bg-white border-t border-gray-100">
        <ProductRow
          title="Popular Products"
          subtitle="Customer favourites across fashion, electronics and home"
          href="/products"
          products={featured}
          linkLabel="Browse all"
        />
      </div>

      {/* Why choose us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">Why Shop With SmartNest</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <Truck className="h-8 w-8 text-emerald-700 mb-3" />
            <h3 className="font-bold text-gray-900 mb-2">Fast Delivery</h3>
            <p className="text-sm text-gray-600">Same-day dispatch in Nairobi and countrywide courier delivery.</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <ShieldCheck className="h-8 w-8 text-emerald-700 mb-3" />
            <h3 className="font-bold text-gray-900 mb-2">Cash on Delivery</h3>
            <p className="text-sm text-gray-600">Pay when you receive your order. M-Pesa arrangements available on request.</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <Headphones className="h-8 w-8 text-emerald-700 mb-3" />
            <h3 className="font-bold text-gray-900 mb-2">Real Support</h3>
            <p className="text-sm text-gray-600">Ask for product advice, delivery updates or repairs on WhatsApp.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '../contexts/CartContext';
import { 
  Star, 
  ShoppingCart, 
  ArrowLeft, 
  Minus, 
  Plus, 
  MessageCircle,
  Share2,
  Copy,
  Check,
  Truck,
  Smartphone,
  Building2
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProductCard from '../components/product/ProductCard';
import FavoriteButton from '../components/common/FavoriteButton';
import { getProductHoverEffect } from '@/src/lib/productHover';

export default function ProductDetailPage({ product, category, related = [] }) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [selectedAttrs, setSelectedAttrs] = useState({});
  const [added, setAdded] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!product) return null;

  const isRackImage = product.images?.[0]?.startsWith('/rail/');
  const hoverEffect = getProductHoverEffect(product);
  const rotationClass =
    hoverEffect === 'spin'
      ? 'product-spin-3d'
      : hoverEffect === 'tilt'
        ? 'product-rotate-3d'
        : '';

  const handleAdd = () => {
    addToCart(product, qty, selectedAttrs);
    setAdded(true);
    toast.success('Added to cart!');
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWhatsAppInquiry = () => {
    const phoneNumber = '254738119756';
    const message = `Hi SmartNest! I'm interested in ${product.name} - KSh ${product.price.toLocaleString()}`;
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${product.name} - KSh ${product.price.toLocaleString()} from SmartNest`;
  
  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Could not copy link');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-5 w-5 ${
            i <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
          } transition-colors`}
        />
      );
    }
    return stars;
  };

  const trustIndicators = [
    { icon: Truck, title: 'Fast Delivery', description: '24-48 hrs Nairobi', color: 'text-blue-700', bg: 'bg-blue-50' },
    { icon: Smartphone, title: 'Pay with M-Pesa', description: 'Send to 0738 119 756', color: 'text-green-700', bg: 'bg-green-50' },
    { icon: Building2, title: 'Cash on Delivery', description: 'Pay on delivery', color: 'text-purple-700', bg: 'bg-purple-50' },
    { icon: MessageCircle, title: 'WhatsApp Support', description: '0738119756', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/category/${category.slug}`} className="hover:text-emerald-700">
              {category.nameSwahili}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-700 line-clamp-1">{product.name}</span>
      </nav>

      <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </button>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <div className="sticky top-24">
          <div
            className={`relative aspect-square rounded-xl overflow-hidden ${
              isRackImage ? 'bg-[#f5ede3]' : 'bg-gray-100'
            } ${hoverEffect ? 'product-rotate-stage' : ''}`}
          >
            <div className={`absolute inset-0 ${rotationClass}`}>
              <Image
                src={product.images?.[0] || '/placeholder.svg'}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className={
                  isRackImage
                    ? 'object-contain p-10 drop-shadow-[0_12px_24px_rgba(0,0,0,0.14)]'
                    : 'object-cover'
                }
              />
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            {product.condition && product.condition !== 'new' && (
              <span className="inline-block mt-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                {product.condition === 'refurbished' ? 'Refurbished' : 'Used'}
              </span>
            )}
            <div className="flex items-center mt-2 space-x-4">
              <div className="flex items-center">
                {renderStars(product.rating || 0)}
                <span className="ml-2 text-sm text-gray-600">({product.reviewCount || 0} reviews)</span>
              </div>
            </div>
          </div>

          <div className="flex items-baseline space-x-3">
            <span className="text-3xl font-bold text-gray-900">KSh {product.price.toLocaleString()}</span>
            {product.compareAtPrice && (
              <span className="text-xl text-gray-500 line-through">KSh {product.compareAtPrice.toLocaleString()}</span>
            )}
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 gap-3 py-4 border-y border-gray-100">
            {trustIndicators.map((indicator, idx) => (
              <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl ${indicator.bg}`}>
                <indicator.icon className={`h-5 w-5 ${indicator.color}`} />
                <div>
                  <p className={`text-sm font-semibold ${indicator.color}`}>{indicator.title}</p>
                  <p className="text-xs text-gray-600">{indicator.description}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Quantity:</span>
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="p-2 hover:bg-gray-100">
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 font-medium">{qty}</span>
              <button onClick={() => setQty(Math.min(product.inventory, qty + 1))} aria-label="Increase quantity" className="p-2 hover:bg-gray-100">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className={`text-sm ${product.inventory < 10 ? 'text-orange-700' : 'text-gray-600'}`}>
              {product.inventory} left in stock
            </span>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-3">
            <button 
              onClick={handleWhatsAppInquiry}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-lg transition-colors bg-green-700 hover:bg-green-800 text-white"
            >
              <MessageCircle className="h-5 w-5" />
              Ask on WhatsApp
            </button>
            
            {/* Favorite Button */}
            <FavoriteButton productId={product._id} size="h-6 w-6" className="p-3" />
            
            {/* Share Button */}
            <div className="relative">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-lg transition-colors bg-gray-100 hover:bg-gray-200 text-gray-700"
              >
                <Share2 className="h-5 w-5" />
                Share
              </button>
              
              {showShareMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowShareMenu(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden">
                    <div className="p-2">
                      <button
                        onClick={copyToClipboard}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        {copied ? <Check className="h-5 w-5 text-green-700" /> : <Copy className="h-5 w-5 text-gray-500" />}
                        <span className="text-sm">Copy Link</span>
                      </button>
                      <button
                        onClick={() => window.open(shareLinks.facebook, '_blank')}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <span className="h-5 w-5 flex items-center justify-center text-blue-700 font-bold text-lg">f</span>
                        <span className="text-sm">Share on Facebook</span>
                      </button>
                      <button
                        onClick={() => window.open(shareLinks.twitter, '_blank')}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <span className="h-5 w-5 flex items-center justify-center text-sky-500 text-lg">𝕏</span>
                        <span className="text-sm">Share on Twitter</span>
                      </button>
                      <button
                        onClick={() => window.open(shareLinks.whatsapp, '_blank')}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <MessageCircle className="h-5 w-5 text-green-700" />
                        <span className="text-sm">Share on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <button 
            onClick={handleAdd} 
            disabled={product.inventory === 0 || added}
            className={`w-full flex items-center justify-center px-6 py-4 rounded-xl font-bold text-lg transition-colors ${
              added ? 'bg-green-700 text-white' : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-gray-300'
            }`}
          >
            {added ? (
              <>✓ Added</>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </>
            )}
          </button>

          {/* Product Specifications */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="border-t border-gray-200 pt-6">
              <h2 className="font-semibold text-gray-900 mb-3">Specifications</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(product.attributes)
                  .filter(([key]) => key !== 'colorHex')
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600 capitalize">{k}</dt>
                      <dd className="font-medium text-gray-900">{Array.isArray(v) ? v.join(', ') : String(v)}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {related && related.filter((item) => item._id !== product._id).length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related
              .filter((item) => item._id !== product._id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
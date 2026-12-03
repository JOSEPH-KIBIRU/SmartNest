'use client';

import React from 'react';
import Link from 'next/link';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAuth } from '../contexts/AuthContext';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';
import { getProductHoverEffect } from '@/src/lib/productHover';

export default function FavoritesPage() {
  const { favorites, removeFavorite, favoriteCount, isInitialized } = useFavorites();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  
  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    addToCart(product, 1, {});
    toast.success('Added to cart!');
  };
  
  const handleRemove = async (productId, e) => {
    e.stopPropagation();
    await removeFavorite(productId);
  };
  
  if (!isInitialized) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="animate-pulse">
          <Heart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <div className="h-8 w-48 bg-gray-200 rounded mx-auto mb-4"></div>
        </div>
      </div>
    );
  }
  
  if (favorites.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Heart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Wishlist Is Empty</h2>
        <p className="text-gray-600 mb-6">
          {isAuthenticated 
            ? 'You have not added any products to your wishlist yet.'
            : 'Login or add products to your wishlist without an account.'}
        </p>
        <Link 
          href="/products" 
          className="inline-flex items-center gap-2 bg-emerald-700 text-white px-6 py-3 rounded-lg hover:bg-emerald-800"
        >
          Start Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-600 mt-1">
            You have {favoriteCount} items in your wishlist
            {!isAuthenticated && ' (Saved in this browser)'}
          </p>
        </div>
        <Link 
          href="/products" 
          className="text-emerald-700 hover:text-emerald-700 font-medium flex items-center gap-1"
        >
          Add More
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      
      {!isAuthenticated && favorites.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
          Tip: Your wishlist is saved in this browser.
        </div>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favorites.map((item) => {
          const hoverEffect = getProductHoverEffect(item.product);
          const rotationClass =
            hoverEffect === 'spin'
              ? 'product-spin-3d'
              : hoverEffect === 'tilt'
                ? 'product-rotate-3d'
                : '';
          return (
          <div key={item.productId} className="group relative bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
            {/* Remove button */}
            <button
              onClick={(e) => handleRemove(item.productId, e)}
              className="absolute top-2 right-2 z-10 p-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            
            <Link href={`/product/${item.product?.slug || item.productId}`}>
              <div
                className={`aspect-square overflow-hidden ${
                  item.product?.images?.[0]?.startsWith('/rail/')
                    ? 'bg-[#f5ede3]'
                    : 'bg-gray-100'
                } ${hoverEffect ? 'product-rotate-stage' : ''}`}
              >
                <div className={`h-full w-full ${rotationClass}`}>
                  <img 
                    src={item.product?.images?.[0] || '/placeholder.svg'} 
                    alt={item.product?.name}
                    className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${
                      item.product?.images?.[0]?.startsWith('/rail/')
                        ? 'object-contain p-4'
                        : 'object-cover'
                    }`}
                  />
                </div>
              </div>
            </Link>
            
            <div className="p-4">
              <Link href={`/product/${item.product?.slug || item.productId}`}>
                <h3 className="font-semibold text-gray-800 hover:text-emerald-700 transition-colors line-clamp-2">
                  {item.product?.name || 'Product'}
                </h3>
              </Link>
              
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {item.product?.description}
              </p>
              
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xl font-bold text-gray-900">
                  KSh {item.product?.price?.toLocaleString() || 0}
                </span>
                
                <button
                  onClick={(e) => handleAddToCart(item.product, e)}
                  disabled={item.product?.inventory === 0}
                  className="p-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors disabled:bg-gray-400"
                >
                  <ShoppingCart className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
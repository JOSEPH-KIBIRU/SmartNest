"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import FavoriteButton from "../common/FavoriteButton";
import toast from "react-hot-toast";
import { getProductHoverEffect } from "@/src/lib/productHover";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const isRackImage = product.images?.[0]?.startsWith('/rail/');
  const hoverEffect = getProductHoverEffect(product);
  const rotationClass =
    hoverEffect === 'spin'
      ? 'product-spin-3d'
      : hoverEffect === 'tilt'
        ? 'product-rotate-3d'
        : '';

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, {});
    toast.success("Imeongezwa kwenye kikapu!");
  };

  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) *
          100,
      )
    : 0;

  return (
    <div className="group relative bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Favorite Button */}
      <div className="absolute top-2 right-2 z-10">
        <FavoriteButton productId={product._id} product={product} />
      </div>

      {/* Discount Badge */}
      {discount > 0 && (
        <div className="absolute top-2 left-2 z-10 bg-red-600 text-white px-2 py-1 rounded-md text-xs font-bold">
          -{discount}%
        </div>
      )}

      {/* Product Image */}
      <Link href={`/product/${product.slug || product._id}`}>
        <div
          className={`relative aspect-square overflow-hidden ${
            isRackImage ? 'bg-[#f5ede3]' : 'bg-gray-100'
          } ${hoverEffect ? 'product-rotate-stage' : ''}`}
        >
          <div className={`absolute inset-0 ${rotationClass}`}>
            <Image
              src={product.images?.[0] || "/placeholder.svg"}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={`group-hover:scale-105 transition-transform duration-300 ${
                isRackImage
                  ? 'object-contain p-5 drop-shadow-[0_8px_16px_rgba(0,0,0,0.12)]'
                  : 'object-cover'
              }`}
            />
          </div>
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4">
        <Link href={`/product/${product.slug || product._id}`}>
          <h3 className="text-lg font-semibold text-gray-800 hover:text-emerald-700 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
          {product.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gray-900">
              KSh {product.price.toLocaleString()}
            </span>
            {product.compareAtPrice && (
              <span className="ml-2 text-sm text-gray-500 line-through">
                KSh {product.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.inventory === 0}
            aria-label={`Add ${product.name} to cart`}
            className="p-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
        </div>

        {/* Stock indicator */}
        {product.inventory > 0 && product.inventory < 10 && (
          <p className="text-xs text-orange-700 mt-2">
            Only {product.inventory} left
          </p>
        )}
      </div>
    </div>
  );
}

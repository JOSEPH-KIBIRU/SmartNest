'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  MessageCircle,
  ShoppingBag,
  Truck,
} from 'lucide-react';

function stockLabel(inventory) {
  if (inventory <= 0) return 'Sold out';
  if (inventory <= 5) return `Only ${inventory} left`;
  return 'In stock';
}

export default function GarmentDetails({
  product,
  group,
  sizes = [],
  selectedSize,
  onSelectSize,
  colourVariants = [],
  onSelectVariant,
  onAddToCart,
  added = false,
}) {
  const colour = product.attributes?.color;
  const colourHex = product.attributes?.colorHex || '#d1d5db';
  const inStock = product.inventory > 0;

  return (
    <div className="flex h-full flex-col">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">
        {group?.label || 'Clothing'}
      </p>

      <h2
        data-rack-detail-title
        tabIndex={-1}
        className="mt-2 text-3xl font-black leading-tight tracking-tight text-gray-900 outline-none md:text-4xl"
      >
        {product.name}
      </h2>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-2xl font-bold text-gray-900">
          KSh {product.price.toLocaleString()}
        </p>
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <p className="text-base text-gray-600 line-through">
            KSh {product.compareAtPrice.toLocaleString()}
          </p>
        )}
        {colour && (
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs font-medium text-gray-700">
            <span
              className="h-3 w-3 rounded-full border border-black/15"
              style={{ backgroundColor: colourHex }}
            />
            {colour}
          </span>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-gray-700 md:text-base">
        {product.description}
      </p>

      <p
        className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium ${
          inStock ? 'text-emerald-800' : 'text-red-700'
        }`}
      >
        <Truck className="h-4 w-4" aria-hidden="true" />
        {stockLabel(product.inventory)} - delivered in 24-48 hrs in Nairobi
      </p>

      {colourVariants.length > 1 && (
        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-600">
            Colours
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {colourVariants.map((variant) => {
              const active = variant._id === product._id;
              const variantColour = variant.attributes?.color || 'Colour';
              return (
                <button
                  key={variant._id}
                  type="button"
                  onClick={() => onSelectVariant(variant._id)}
                  aria-pressed={active}
                  aria-label={`Show ${variantColour}`}
                  title={variantColour}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-emerald-800 bg-emerald-800 text-white'
                      : 'border-black/15 bg-white/60 text-gray-700 hover:border-emerald-700'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/20"
                    style={{
                      backgroundColor:
                        variant.attributes?.colorHex || '#d1d5db',
                    }}
                  />
                  {variantColour}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-600">
            Size
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {sizes.map((size) => {
              const active = String(size) === String(selectedSize);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  aria-pressed={active}
                  className={`inline-flex min-w-11 items-center justify-center gap-1 rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-emerald-800 bg-emerald-800 text-white'
                      : 'border-black/15 bg-white/60 text-gray-800 hover:border-emerald-700'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex flex-col gap-3 lg:flex-row">
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!inStock || added}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-base font-bold transition-colors ${
            added
              ? 'bg-emerald-800 text-white'
              : 'bg-emerald-800 text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600'
          }`}
        >
          {added ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" /> Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {inStock ? 'Add to Cart' : 'Sold out'}
            </>
          )}
        </button>

        <Link
          href={`/product/${product.slug || product._id}`}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-black/20 bg-white/60 px-5 py-3.5 text-base font-semibold text-gray-900 transition-colors hover:border-emerald-800 hover:text-emerald-900"
        >
          View details
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <a
        href={`https://wa.me/254738119756?text=${encodeURIComponent(
          `Hi SmartNest! I'm interested in ${product.name} - KSh ${product.price.toLocaleString()}`,
        )}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-emerald-800"
      >
        <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        Ask about this piece on WhatsApp
      </a>

      <p className="mt-4 text-xs text-gray-600">
        Tip: use the arrow keys to move along the rack, or Esc to return to it.
      </p>
    </div>
  );
}

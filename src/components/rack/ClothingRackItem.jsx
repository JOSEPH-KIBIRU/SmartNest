'use client';

import Image from 'next/image';
import Hanger from './Hanger';

export default function ClothingRackItem({
  product,
  index = 0,
  selected = false,
  dimmed = false,
  duplicate = false,
  onSelect,
}) {
  const colour = product.attributes?.color;

  return (
    <button
      type="button"
      data-rack-item={duplicate ? undefined : product._id}
      tabIndex={duplicate ? -1 : undefined}
      aria-hidden={duplicate ? 'true' : undefined}
      onClick={() => onSelect(product._id)}
      aria-pressed={selected}
      className={`group relative flex w-[150px] shrink-0 snap-center flex-col items-center text-center outline-none transition-[opacity,transform] duration-500 md:w-[190px] ${
        dimmed
          ? 'opacity-80 hover:opacity-100'
          : 'opacity-100 hover:-translate-y-2 focus-visible:-translate-y-2'
      }`}
    >
      <span className="pointer-events-none relative z-10 block h-10 w-16 md:w-[72px]">
        <Hanger className="h-full w-full" />
      </span>

      <span className="relative -mt-7 block aspect-[3/4] w-full md:-mt-8">
        <Image
          src={product.images?.[0] || '/placeholder.svg'}
          alt=""
          fill
          priority={index < 4}
          sizes="(max-width: 768px) 45vw, 190px"
          className="object-contain p-1 drop-shadow-[0_7px_12px_rgba(0,0,0,0.16)] transition-transform duration-500 group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />
      </span>

      <span className="mt-1 line-clamp-2 text-xs font-semibold text-gray-900 md:text-sm">
        {product.name}
      </span>
      <span className="mt-0.5 text-xs text-gray-600">
        KSh {product.price.toLocaleString()}
      </span>
      {colour && (
        <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-gray-600">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/10"
            style={{ backgroundColor: product.attributes?.colorHex || '#d1d5db' }}
          />
          {colour}
        </span>
      )}
      <span className="sr-only">Select this garment</span>
    </button>
  );
}

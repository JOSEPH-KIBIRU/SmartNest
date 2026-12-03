'use client';

import Link from 'next/link';
import { ArrowRight, Shirt } from 'lucide-react';
import ClothingRackItem from './ClothingRackItem';
import Hanger from './Hanger';

export default function RackRail({ group, selectedId, onSelect, dimmed = false }) {
  if (!group) return null;

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-x-0 top-[7px] z-0 h-[7px] rounded-full bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-[0_3px_8px_rgba(0,0,0,0.18)]"
        aria-hidden="true"
      />

      {group.products.length === 0 ? (
        <div className="relative z-10 flex flex-col items-center rounded-sm border border-dashed border-black/15 px-6 py-14 text-center">
          <Hanger className="h-10 w-16" />
          <p className="mt-4 text-base font-semibold text-gray-900">
            The {group.label.toLowerCase()} rail is empty right now.
          </p>
          <p className="mt-1 max-w-md text-sm text-gray-600">
            New pieces are added every week. Browse the category or check the
            full rack for what is in stock today.
          </p>
          <Link
            href={`/category/${group.slug}`}
            className="mt-5 inline-flex items-center text-sm font-semibold text-emerald-800 hover:text-emerald-900"
          >
            Visit {group.label} <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div
          className="relative z-10 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={`${group.label} clothing rail`}
        >
          <div className="mx-auto flex w-max justify-start gap-5 px-1 pt-0 md:gap-9">
            {group.products.map((product, index) => (
              <ClothingRackItem
                key={product._id}
                product={product}
                index={index}
                selected={selectedId === product._id}
                dimmed={dimmed}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      )}

      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-600">
        <Shirt className="h-3.5 w-3.5" aria-hidden="true" />
        {group.products.length} {group.products.length === 1 ? 'piece' : 'pieces'} on the {group.label.toLowerCase()} rail
      </p>
    </div>
  );
}

'use client';

import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

export default function RackNavigation({
  index,
  count,
  onPrev,
  onNext,
  onBack,
}) {
  const single = count < 2;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Return to rack
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={single}
          aria-label="Previous garment"
          className="rounded-full border border-black/15 bg-white/70 p-2 text-gray-800 transition-colors hover:border-emerald-700 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p
          className="min-w-14 text-center text-xs font-semibold uppercase tracking-[0.2em] text-gray-600"
          aria-live="polite"
        >
          {index + 1} / {count}
        </p>
        <button
          type="button"
          onClick={onNext}
          disabled={single}
          aria-label="Next garment"
          className="rounded-full border border-black/15 bg-white/70 p-2 text-gray-800 transition-colors hover:border-emerald-700 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

'use client';

import { RotateCcw } from 'lucide-react';

export default function GarmentViewToggle({ view, onChange, hasBackImage }) {
  return (
    <div className="mt-4 flex flex-col items-center gap-2">
      <div
        className="inline-flex items-center rounded-full border border-black/15 bg-white/70 p-1"
        role="group"
        aria-label="Garment view"
      >
        <RotateCcw
          className="ml-2 h-4 w-4 text-gray-500"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChange('front')}
          aria-pressed={view === 'front'}
          className={`ml-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            view === 'front'
              ? 'bg-emerald-800 text-white'
              : 'text-gray-700 hover:text-emerald-800'
          }`}
        >
          Front
        </button>
        <button
          type="button"
          onClick={() => onChange('back')}
          aria-pressed={view === 'back'}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            view === 'back'
              ? 'bg-emerald-800 text-white'
              : 'text-gray-700 hover:text-emerald-800'
          }`}
        >
          Back
        </button>
      </div>
      <p className="text-xs text-gray-600">
        {hasBackImage
          ? 'Front and back product photos'
          : 'Back photo coming soon - showing the available view'}
      </p>
    </div>
  );
}

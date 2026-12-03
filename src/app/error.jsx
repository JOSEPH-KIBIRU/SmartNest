'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled UI error:', error);
  }, [error]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <AlertTriangle className="mx-auto h-14 w-14 text-amber-500 mb-6" />
      <h1 className="text-2xl font-bold text-gray-900 mb-3">Something went wrong</h1>
      <p className="text-gray-600 mb-8">
        Please try again. If the problem continues, contact us on WhatsApp.
      </p>
      <button
        onClick={reset}
        className="px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800"
      >
        Try Again
      </button>
    </div>
  );
}

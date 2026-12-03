'use client';

import React from 'react';
import Link from 'next/link';
import { useCompleteSignUpWithEmailPassword } from '@convex-dev/auth/methods/email-password/react';
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { api } from '../../convex/_generated/api';

function messageFor(userError) {
  switch (userError.error) {
    case 'MISSING_SECRET':
      return 'Open this link in the browser where you signed up. For security, the link only works in the browser that started the sign-up.';
    case 'INVALID_CHALLENGE':
      return 'This link is no longer valid. It may have expired or already been used. Please sign up again to get a new link.';
    case 'INCORRECT_CODE':
      return 'This is not the latest link. Open the newest email we sent you.';
    case 'EMAIL_TAKEN':
      return 'This email address is already in use. Please login instead.';
    default:
      console.error('Email validation failed:', userError);
      return 'Something went wrong. Reload the page and try again.';
  }
}

export default function ValidateEmailPage({ code }) {
  const emailCode = code;

  if (!emailCode) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Incomplete link</h1>
        <p className="text-gray-600 mb-6">Use the link from the email we sent you.</p>
        <Link href="/login" className="text-emerald-700 font-medium hover:underline">
          Back to login
        </Link>
      </div>
    );
  }

  return <ValidateEmailWithCode emailCode={emailCode} />;
}

function ValidateEmailWithCode({ emailCode }) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode });

  if (state.status === 'loading') {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-700 mb-4" />
        <p className="text-gray-600">Validating your email...</p>
      </div>
    );
  }

  if (state.status === 'complete') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Email validated</h1>
        <p className="text-gray-600 mb-8">
          Your account is ready and you are signed in. Welcome to SmartNest!
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/products" className="px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800">
            Start Shopping
          </Link>
          <Link href="/orders" className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50">
            My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
      <h1 className="text-2xl font-bold text-gray-900 mb-3">Could not validate email</h1>
      <p className="text-gray-600 mb-6">{messageFor(state.userError)}</p>
      <Link href="/login" className="text-emerald-700 font-medium hover:underline">
        Back to login
      </Link>
    </div>
  );
}

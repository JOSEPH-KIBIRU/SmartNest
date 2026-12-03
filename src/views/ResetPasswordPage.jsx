'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCompletePasswordRecovery } from '@convex-dev/auth/methods/email-password/react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { api } from '../../convex/_generated/api';

function errorMessage(userError) {
  if (!userError) return 'Something went wrong.';
  switch (userError.error) {
    case 'MISSING_SECRET':
      return 'Open this link in the browser where you requested the password reset.';
    case 'INVALID_CHALLENGE':
      return 'This link is no longer valid. It may have expired (10 minutes) or already been used. Request a new link.';
    case 'INCORRECT_CODE':
      return 'This is not the latest link. Open the newest email we sent you.';
    case 'PASSWORD_TOO_SHORT':
      return `Password must be at least ${userError.minimumLength ?? 8} characters.`;
    case 'PASSWORD_TOO_LONG':
      return `Password is too long (maximum ${userError.maximumLength ?? 128}).`;
    case 'PASSWORD_HAS_SURROUNDING_WHITESPACE':
      return 'Password must not start or end with spaces.';
    case 'PASSWORD_TOO_COMMON':
      return 'This password is too common. Choose another.';
    default:
      console.error('Password reset failed:', userError);
      return 'Something went wrong. Reload the page and try again.';
  }
}

export default function ResetPasswordPage({ code }) {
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

  return <ResetPasswordWithCode emailCode={emailCode} />;
}

function ResetPasswordWithCode({ emailCode }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode });
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (state.status === 'complete') {
      router.replace('/');
    }
  }, [state.status, router]);

  if (state.status === 'loading') {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-700 mb-4" />
        <p className="text-gray-600">Checking your link...</p>
      </div>
    );
  }

  if (state.status === 'complete') {
    return null;
  }

  if (state.status === 'error') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Could not reset password</h1>
        <p className="text-gray-600 mb-6">{errorMessage(state.userError)}</p>
        <Link href="/login" className="text-emerald-700 font-medium hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    const result = await state.completePasswordRecovery({ newPassword });
    if (result.status === 'complete') return;
    if (result.userError.error === 'INVALID_CHALLENGE' || result.userError.error === 'INCORRECT_CODE') {
      return;
    }
    setError(errorMessage(result.userError));
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose a new password</h1>
      <p className="text-gray-600 mb-6">Your link is valid. Set a new password to continue.</p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600"
            placeholder="At least 8 characters"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={state.pending}
          className="w-full py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 disabled:bg-gray-400"
        >
          {state.pending ? 'Saving...' : 'Save password'}
        </button>
      </form>
    </div>
  );
}

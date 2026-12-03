'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useSignInWithEmailPassword,
  useSignUpWithEmailPassword,
  useStartPasswordRecovery,
} from '@convex-dev/auth/methods/email-password/react';
import { Store, LogIn, UserPlus, Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../contexts/AuthContext';

const MIN_PASSWORD_HINT = 8;

function errorMessage(userError) {
  if (!userError) return 'Something went wrong. Please try again.';
  switch (userError.error) {
    case 'INVALID_EMAIL':
      return 'That email address does not look valid.';
    case 'EMAIL_TAKEN':
      return 'An account already exists with this email. Login instead.';
    case 'EMAIL_NOT_FOUND':
      return 'No account exists with this email.';
    case 'USER_NOT_FOUND':
      return 'No account exists with this email. Make sure you validated your email.';
    case 'INVALID_CREDENTIALS':
      return 'Incorrect email or password.';
    case 'PASSWORD_TOO_SHORT':
      return `Password must be at least ${userError.minimumLength ?? MIN_PASSWORD_HINT}.`;
    case 'PASSWORD_TOO_LONG':
      return `Password is too long (maximum ${userError.maximumLength ?? 128}).`;
    case 'PASSWORD_HAS_SURROUNDING_WHITESPACE':
      return 'Password must not start or end with spaces.';
    case 'PASSWORD_TOO_COMMON':
      return 'This password is too common. Choose another.';
    case 'RATE_LIMITED':
      return `Too many attempts. Try again in ${Math.ceil((userError.retryAfterMs ?? 30000) / 1000)}.`;
    default:
      console.error('Auth error:', userError);
      return 'Something went wrong. Please try again.';
  }
}

export default function LoginPage({ from = '/' }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [sentTo, setSentTo] = useState(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');

  const { signIn, pending: signingIn } = useSignInWithEmailPassword(api.auth);
  const { signUp, pending: signingUp } = useSignUpWithEmailPassword(api.auth);
  const { startPasswordRecovery, pending: sendingRecovery } =
    useStartPasswordRecovery(api.auth);

  useEffect(() => {
    if (isAuthenticated) router.replace(from);
  }, [isAuthenticated, router, from]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-700" />
      </div>
    );
  }

  const resetMessages = () => {
    setError(null);
    setSentTo(null);
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    setError(null);
    const result = await signIn({ email: email.trim(), password });
    if (result.status === 'complete') {
      // The auth state effect above performs the redirect once Convex has
      // adopted the new session.
      return;
    }
    setError(errorMessage(result.userError));
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    setError(null);
    const result = await signUp({ email: email.trim(), password });
    if (result.success) {
      setSentTo(email.trim());
      return;
    }
    setError(errorMessage(result.userError));
  };

  const handleRecovery = async (event) => {
    event.preventDefault();
    setError(null);
    const result = await startPasswordRecovery({ email: recoveryEmail.trim() });
    if (result.success) {
      setSentTo(result.sentTo);
      return;
    }
    setError(errorMessage(result.userError));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Store className="h-12 w-12 text-emerald-700" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
          Welcome to SmartNest
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Login or create an account to complete your purchase.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {sentTo ? (
            <div className="text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
              <h3 className="text-lg font-semibold text-gray-900">Check your email</h3>
              <p className="text-sm text-gray-600">
                We sent a link to <strong>{sentTo}</strong>. Open the link in this same browser to continue.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('signin');
                }}
                className="text-sm font-medium text-emerald-700 hover:text-emerald-700"
              >
                Back to login
              </button>
            </div>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleRecovery} className="space-y-4">
              <div className="text-center">
                <Mail className="mx-auto h-10 w-10 text-emerald-700 mb-2" />
                <h3 className="text-lg font-semibold text-gray-900">Forgot password?</h3>
                <p className="text-sm text-gray-600">
                  We will send you a password reset link.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={recoveryEmail}
                  onChange={(event) => setRecoveryEmail(event.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="wewe@mfano.com"
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={sendingRecovery}
                className="w-full py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 disabled:bg-gray-400"
              >
                {sendingRecovery ? 'Sending...' : 'Send link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('signin');
                }}
                className="w-full flex items-center justify-center text-sm text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-1" /> Back to login
              </button>
            </form>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('signin');
                  }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    mode === 'signin'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('signup');
                  }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    mode === 'signup'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form
                onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    placeholder="wewe@mfano.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    placeholder="Angalau herufi 8"
                  />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={signingIn || signingUp}
                  className="w-full flex items-center justify-center py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 disabled:bg-gray-400"
                >
                  {mode === 'signin' ? (
                    <>
                      <LogIn className="h-5 w-5 mr-2" />
                      {signingIn ? 'Logging in...' : 'Login'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5 mr-2" />
                      {signingUp ? 'Creating account...' : 'Create Account'}
                    </>
                  )}
                </button>
              </form>

              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('forgot');
                  }}
                  className="mt-4 w-full text-center text-sm text-emerald-700 hover:text-emerald-700"
                >
                  Forgot password?
                </button>
              )}
            </>
          )}

          <div className="mt-6">
            <Link
              href="/"
              className="w-full flex justify-center items-center text-sm text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Home
            </Link>
          </div>

          <p className="mt-6 text-xs text-center text-gray-500">
            By logging in, you agree to our terms of use and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}

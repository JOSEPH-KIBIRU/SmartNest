'use client';

import React, { createContext, useContext, useCallback } from 'react';
import { useConvexAuth, useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '../../convex/_generated/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { isLoading: sessionLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const user = useQuery(api.users.me, isAuthenticated ? {} : 'skip');
  const router = useRouter();
  const pathname = usePathname();

  // Treat "signed in but profile still loading" as loading, so route guards
  // never make a decision on an undefined role. A session without a user row
  // is treated as signed out.
  const profileLoading = isAuthenticated && user === undefined;
  const isLoading = sessionLoading || profileLoading;
  const effectiveIsAuthenticated =
    isAuthenticated && user !== undefined && user !== null;

  const login = useCallback(() => {
    router.push(`/login?from=${encodeURIComponent(pathname || '/')}`);
  }, [router, pathname]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      router.replace('/');
    }
  }, [signOut, router]);

  const value = {
    user: user ?? null,
    isAuthenticated: effectiveIsAuthenticated,
    isLoading,
    isAdmin: user?.role === 'admin',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

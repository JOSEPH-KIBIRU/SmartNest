'use client';

import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
import { Toaster } from 'react-hot-toast';
import { api } from '@/convex/_generated/api';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { FavoritesProvider } from '@/src/contexts/FavoritesContext';
import { CartProvider } from '@/src/contexts/CartContext';

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL, {
  unsavedChangesWarning: false,
});

export default function Providers({ children }) {
  return (
    <ConvexAuthProvider
      client={convex}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            {children}
            <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ConvexAuthProvider>
  );
}

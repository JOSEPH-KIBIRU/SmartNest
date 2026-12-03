'use client';

import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
import { Toaster } from 'react-hot-toast';
import { api } from '@/convex/_generated/api';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { FavoritesProvider } from '@/src/contexts/FavoritesContext';
import { CartProvider } from '@/src/contexts/CartContext';

// Convex URLs are public. The fallback keeps preview/Vercel builds working
// before the deployment has its environment variables configured. Set
// NEXT_PUBLIC_CONVEX_URL in Vercel to the production Convex deployment.
const convexUrl =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  'https://befitting-frog-935.convex.cloud';

const convex = new ConvexReactClient(convexUrl, {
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

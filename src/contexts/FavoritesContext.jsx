'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const FavoritesContext = createContext(null);
const FAVORITES_STORAGE_KEY = 'smartnest_favorites';

export function FavoritesProvider({ children }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [guestFavorites, setGuestFavorites] = useState([]);
  const [initialized, setInitialized] = useState(false);
  const syncedRef = useRef(false);

  const serverFavorites = useQuery(
    api.favorites.getFavorites,
    isAuthenticated ? {} : 'skip',
  );
  const addFavoriteMutation = useMutation(api.favorites.addFavorite);
  const removeFavoriteMutation = useMutation(api.favorites.removeFavorite);
  const syncFavoritesMutation = useMutation(api.favorites.syncFavorites);

  // Load guest favorites from localStorage once.
  useEffect(() => {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setGuestFavorites(parsed);
      } catch (error) {
        console.error('Could not read local favorites:', error);
      }
    }
    setInitialized(true);
  }, []);

  // Persist guest favorites while signed out.
  useEffect(() => {
    if (!initialized || isAuthenticated) return;
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(guestFavorites));
  }, [guestFavorites, initialized, isAuthenticated]);

  // Merge local favorites into the account on sign-in.
  useEffect(() => {
    if (!initialized || !isAuthenticated || syncedRef.current) return;
    if (guestFavorites.length === 0) {
      syncedRef.current = true;
      return;
    }

    syncedRef.current = true;
    const productIds = guestFavorites.map((favorite) => favorite.productId);
    syncFavoritesMutation({ productIds })
      .then(() => {
        localStorage.removeItem(FAVORITES_STORAGE_KEY);
        setGuestFavorites([]);
      })
      .catch((error) => {
        syncedRef.current = false;
        console.error('Could not sync favorites:', error);
      });
  }, [initialized, isAuthenticated, guestFavorites, syncFavoritesMutation]);

  const favorites = isAuthenticated ? serverFavorites ?? [] : guestFavorites;
  const favoriteIds = new Set(favorites.map((favorite) => favorite.productId));

  const addFavorite = async (productId, productData = null) => {
    if (favoriteIds.has(productId)) {
      toast.success('Already in your wishlist!');
      return false;
    }

    if (!isAuthenticated) {
      setGuestFavorites((previous) => [
        ...previous,
        { productId, addedAt: Date.now(), product: productData },
      ]);
      toast.success('Added to your wishlist!');
      return true;
    }

    try {
      const result = await addFavoriteMutation({ productId });
      toast.success(
        result.success ? 'Added to your wishlist!' : 'Already in your wishlist!',
      );
      return result.success;
    } catch (error) {
      toast.error('Could not add to wishlist');
      return false;
    }
  };

  const removeFavorite = async (productId) => {
    if (!isAuthenticated) {
      setGuestFavorites((previous) =>
        previous.filter((favorite) => favorite.productId !== productId),
      );
      toast.success('Removed from your wishlist');
      return true;
    }

    try {
      const result = await removeFavoriteMutation({ productId });
      if (result.success) toast.success('Removed from your wishlist');
      return result.success;
    } catch (error) {
      toast.error('Could not remove from wishlist');
      return false;
    }
  };

  const toggleFavorite = async (productId, productData = null) => {
    if (favoriteIds.has(productId)) {
      return await removeFavorite(productId);
    }
    return await addFavorite(productId, productData);
  };

  const isFavorite = (productId) => favoriteIds.has(productId);

  const value = {
    favorites,
    favoriteIds,
    favoriteCount: favorites.length,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    isInitialized:
      initialized &&
      !authLoading &&
      (!isAuthenticated || serverFavorites !== undefined),
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
};

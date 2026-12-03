import FavoritesPage from '@/src/views/FavoritesPage';

export const metadata = {
  title: 'My Wishlist',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <FavoritesPage />;
}

import CartPage from '@/src/views/CartPage';

export const metadata = {
  title: 'Cart',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <CartPage />;
}

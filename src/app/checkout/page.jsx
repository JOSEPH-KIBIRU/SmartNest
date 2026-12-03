import CheckoutPage from '@/src/views/CheckoutPage';
import ProtectedRoute from '@/src/components/auth/ProtectedRoute';

export const metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute>
      <CheckoutPage />
    </ProtectedRoute>
  );
}

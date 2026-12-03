import OrdersPage from '@/src/views/OrdersPage';
import ProtectedRoute from '@/src/components/auth/ProtectedRoute';

export const metadata = {
  title: 'My Orders',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute>
      <OrdersPage />
    </ProtectedRoute>
  );
}

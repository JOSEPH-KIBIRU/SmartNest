import AccountPage from '@/src/views/AccountPage';
import ProtectedRoute from '@/src/components/auth/ProtectedRoute';

export const metadata = {
  title: 'My Account',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProtectedRoute>
      <AccountPage />
    </ProtectedRoute>
  );
}

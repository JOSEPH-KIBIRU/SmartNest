import ProtectedRoute from '@/src/components/auth/ProtectedRoute';

export const metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <ProtectedRoute requireAdmin>{children}</ProtectedRoute>;
}

import ResetPasswordPage from '@/src/views/ResetPasswordPage';

export const metadata = {
  title: 'Reset Password',
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const code = typeof params.code === 'string' ? params.code : undefined;
  return <ResetPasswordPage code={code} />;
}

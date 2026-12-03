import LoginPage from '@/src/views/LoginPage';

export const metadata = {
  title: 'Login',
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const from = typeof params.from === 'string' ? params.from : '/';
  return <LoginPage from={from} />;
}

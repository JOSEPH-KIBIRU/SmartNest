import ValidateEmailPage from '@/src/views/ValidateEmailPage';

export const metadata = {
  title: 'Validate Email',
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const code = typeof params.code === 'string' ? params.code : undefined;
  return <ValidateEmailPage code={code} />;
}

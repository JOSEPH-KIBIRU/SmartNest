import OrderSuccessPage from '@/src/views/OrderSuccessPage';

export const metadata = {
  title: 'Agizo limefanikiwa',
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const orderId = typeof params.orderId === 'string' ? params.orderId : undefined;
  const orderNumber =
    typeof params.number === 'string' ? params.number : undefined;
  return <OrderSuccessPage orderId={orderId} orderNumber={orderNumber} />;
}

import React from 'react';
import Link from 'next/link';
import { CheckCircle, Package } from 'lucide-react';

export default function OrderSuccessPage({ orderId, orderNumber }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="h-10 w-10 text-green-700" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Thank you for your order!</h1>
      <p className="text-gray-600 mb-2">Your order has been received successfully.</p>
      {orderNumber ? (
        <p className="text-sm text-gray-500 mb-8">
          Order number: <span className="font-semibold">{orderNumber}</span>
        </p>
      ) : orderId ? (
        <p className="text-sm text-gray-500 mb-8">Order number: #{orderId.slice(-8)}</p>
      ) : (
        <p className="text-sm text-gray-500 mb-8">
          You can view your order on the orders page.
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/orders"
          className="inline-flex items-center justify-center px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800"
        >
          <Package className="mr-2 h-5 w-5" /> View Orders
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

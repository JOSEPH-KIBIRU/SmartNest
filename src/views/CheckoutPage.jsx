'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { CreditCard, MapPin, Phone, User, AlertCircle } from 'lucide-react';
import SavedShippingDetails from '../components/checkout/SavedShippingDetails';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const createOrder = useMutation(api.orders.create);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    region: user?.region || '',
    email: user?.email || '',
    notes: '',
  });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Stable per checkout attempt: a retry after a lost response cannot create a
  // second order or decrement stock twice.
  const clientRequestId = useRef(
    globalThis.crypto?.randomUUID?.() ?? `checkout_${Date.now()}`,
  );

  const quoteItems = useMemo(
    () =>
      cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        attributes: item.selectedAttributes || {},
      })),
    [cart],
  );

  const quote = useQuery(
    api.orders.quote,
    cart.length > 0 ? { items: quoteItems } : 'skip',
  );

  const updateFormData = (newData) => {
    setForm((previous) => ({ ...previous, ...newData }));
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href="/products" className="text-emerald-700 font-medium hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  const subtotal = quote?.subtotal ?? 0;
  const shipping = quote?.shipping ?? 0;
  const tax = quote?.tax ?? 0;
  const grandTotal = quote?.total ?? 0;
  const canSubmit = Boolean(quote?.allAvailable) && !processing;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!quote?.allAvailable) {
      toast.error('Some products are currently unavailable.');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      if (!form.name || !form.phone || !form.address || !form.city || !form.region) {
        toast.error('Please fill in all required fields (*)');
        setProcessing(false);
        return;
      }

      const result = await createOrder({
        items: quoteItems,
        customerEmail: form.email || undefined,
        clientRequestId: clientRequestId.current,
        paymentMethod: 'cod',
        shippingAddress: {
          name: form.name,
          phone: form.phone,
          address: form.address,
          city: form.city,
          region: form.region,
          notes: form.notes || undefined,
        },
      });

      clearCart();
      toast.success('Order placed successfully!');
      router.push(
        `/order-success?orderId=${encodeURIComponent(result.orderId)}&number=${encodeURIComponent(result.orderNumber || '')}`,
      );
    } catch (err) {
      console.error('Order creation error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      {quote && !quote.allAvailable && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
          Some products in your cart are currently unavailable. Please review your cart and try again.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {user && (
            <SavedShippingDetails
              formData={form}
              updateFormData={updateFormData}
            />
          )}

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <MapPin className="mr-2 h-5 w-5 text-emerald-700" />
              Shipping Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    placeholder="+254 712 345 678"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="john@example.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(event) => setForm({ ...form, address: event.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="Street, house number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(event) => setForm({ ...form, city: event.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nairobi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">County *</label>
                <input
                  required
                  type="text"
                  value={form.region}
                  onChange={(event) => setForm({ ...form, region: event.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nairobi County"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  rows={3}
                  placeholder="Delivery notes (e.g. call before arrival)..."
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-emerald-700 text-white py-4 rounded-lg font-bold text-lg hover:bg-emerald-800 disabled:bg-gray-400 transition-colors flex items-center justify-center"
          >
            <CreditCard className="mr-2 h-5 w-5" />
            {processing
              ? 'Processing...'
              : quote
                ? `Place Order — KSh ${grandTotal.toLocaleString()}`
                : 'Calculating...'}
          </button>

          <p className="text-xs text-center text-gray-500">
            Payment: cash on delivery. No online payment is required.
          </p>
        </form>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
            <div className="space-y-4">
              {(quote?.lines ?? cart).map((item, index) => (
                <div key={`${item.productId}-${index}`} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-12 h-12 rounded ${
                        item.image?.startsWith('/rail/')
                          ? 'object-contain bg-[#f5ede3] p-0.5'
                          : 'object-cover'
                      }`}
                    />
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        x{item.quantity}
                        {item.available === false && (
                          <span className="text-red-600 ml-2">unavailable</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">
                    KSh {((item.lineTotal ?? item.price * item.quantity) || 0).toLocaleString()}
                  </span>
                </div>
              ))}

              <div className="pt-4 space-y-2 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">KSh {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping:</span>
                  <span className="font-medium">
                    {shipping === 0 ? 'Free' : `KSh ${shipping.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">VAT (16%):</span>
                  <span className="font-medium">KSh {tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center pt-2 text-lg font-bold border-t border-gray-200">
                  <span>Grand Total:</span>
                  <span className="text-emerald-700">KSh {grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

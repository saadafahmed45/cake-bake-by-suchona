'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CheckCircle2, Lock, Truck, CreditCard, Banknote, ArrowRight } from 'lucide-react';

export default function CheckoutPage() {
  const { data: session } = useSession();
  const { items, subtotal, clearCart, showToast } = useCart();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: 'Dhaka',
    deliveryNote: '',
    paymentMethod: 'cod',
    couponCode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session?.user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || session.user.name || '',
        customerEmail: prev.customerEmail || session.user.email || '',
      }));
    }
  }, [session]);

  const shippingFee = subtotal >= 50 || subtotal === 0 ? 0 : 4;
  const discount =
    form.couponCode.trim().toUpperCase() === 'SWEET10'
      ? Number((subtotal * 0.1).toFixed(2))
      : 0;
  const total = Number((subtotal + shippingFee - discount).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your bag is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order.');
      } else {
        setConfirmedOrder(data.order);
        clearCart();
        showToast('Order placed successfully!');
      }
    } catch {
      setError('Network error while placing order. Make sure MongoDB is connected.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#FDF9F6]">
        <Navbar />
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="rounded-3xl border border-rose-100 bg-white p-10 shadow-xl shadow-rose-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-[#1F191A]">
              Thank You for Your Order!
            </h1>
            <p className="mt-2 text-sm text-[#6E6263]">
              We&apos;ve started preparing your sweet celebration order.
            </p>

            <div className="mt-6 rounded-2xl bg-[#FDF0F2] p-4 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F45D7E]">
                Order Number
              </p>
              <p className="mt-1 text-xl font-extrabold text-[#1F191A]">
                {confirmedOrder.orderNumber}
              </p>
              <p className="mt-2 text-xs text-[#6E6263]">
                Total Paid/Due: <strong>${Number(confirmedOrder.total).toFixed(2)}</strong>
              </p>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href={`/orders?track=${confirmedOrder.orderNumber}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#F45D7E] px-6 py-3 text-sm font-bold text-white hover:bg-[#E04366]"
              >
                Track Order
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="rounded-full border border-rose-200 bg-white px-6 py-3 text-sm font-bold text-[#1F191A] hover:border-[#F45D7E]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold text-[#1F191A]">Checkout</h1>
        <p className="mt-1 text-sm text-[#6E6263]">
          Complete your delivery details for fresh same-day cake delivery.
        </p>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-xs">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#1F191A]">
                <Truck className="h-5 w-5 text-[#F45D7E]" />
                Delivery Information
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="Ayesha Rahman"
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="+880 1711-000000"
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#4A3F40]">Street Address *</label>
                  <input
                    required
                    type="text"
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    placeholder="House 12, Road 4, Banani"
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#4A3F40]">
                    Delivery Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.deliveryNote}
                    onChange={(e) => setForm({ ...form, deliveryNote: e.target.value })}
                    placeholder="Preferred time slot or gate instructions..."
                    className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#1F191A]">Payment Method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cod' })}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    form.paymentMethod === 'cod'
                      ? 'border-[#F45D7E] bg-[#FDF0F2]/70'
                      : 'border-rose-100 hover:border-rose-200'
                  }`}
                >
                  <Banknote className="h-5 w-5 text-[#F45D7E]" />
                  <div>
                    <p className="text-sm font-bold text-[#1F191A]">Cash on Delivery</p>
                    <p className="text-xs text-[#6E6263]">Pay when cake arrives</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'card' })}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    form.paymentMethod === 'card'
                      ? 'border-[#F45D7E] bg-[#FDF0F2]/70'
                      : 'border-rose-100 hover:border-rose-200'
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-[#F45D7E]" />
                  <div>
                    <p className="text-sm font-bold text-[#1F191A]">Card / Online Pay</p>
                    <p className="text-xs text-[#6E6263]">Instant confirmation</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1F191A]">Order Summary</h2>

              {items.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#6E6263]">
                  Your bag is empty.{' '}
                  <Link href="/shop" className="font-bold text-[#F45D7E] underline">
                    Shop cakes
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.cakeMessage || ''}`}
                        className="flex items-center gap-3 border-b border-rose-50 pb-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[#1F191A]">{item.name}</p>
                          <p className="text-xs text-[#6E6263]">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-bold text-[#1F191A]">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code */}
                  <div className="mt-4">
                    <label className="text-xs font-bold text-[#4A3F40]">
                      Promo Code (Try: SWEET10)
                    </label>
                    <input
                      type="text"
                      value={form.couponCode}
                      onChange={(e) => setForm({ ...form, couponCode: e.target.value })}
                      placeholder="Enter SWEET10 for 10% off"
                      className="mt-1.5 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm uppercase outline-none focus:border-[#F45D7E]"
                    />
                  </div>

                  <div className="mt-5 space-y-2 border-t border-rose-100 pt-4 text-sm">
                    <div className="flex justify-between text-[#6E6263]">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-[#6E6263]">
                      <span>Delivery Fee</span>
                      <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between font-semibold text-emerald-600">
                        <span>Discount (SWEET10)</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-rose-100 pt-3 text-base font-extrabold text-[#1F191A]">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#F45D7E] py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-300/60 transition hover:bg-[#E04366] disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4" />
                    <span>{submitting ? 'Placing Order...' : `Place Order • $${total.toFixed(2)}`}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}

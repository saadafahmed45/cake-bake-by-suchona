'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Package, Search, Clock, CheckCircle2, Truck } from 'lucide-react';

const STATUS_BADGES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-sky-50 text-sky-700 border-sky-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

function OrdersContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [trackCode, setTrackCode] = useState(searchParams.get('track') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTrackOrder = async (code) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(code.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found.');
        setOrders([]);
      } else {
        setOrders(data.orders || []);
      }
    } catch {
      setError('Could not check order right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialTrack = searchParams.get('track');
    if (initialTrack) {
      fetchTrackOrder(initialTrack);
      return;
    }

    if (session?.user) {
      setLoading(true);
      fetch('/api/orders')
        .then((r) => r.json())
        .then((d) => setOrders(d.orders || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [session, searchParams]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1F191A]">Orders &amp; Tracking</h1>
          <p className="mt-1 text-sm text-[#6E6263]">
            Check real-time baking &amp; delivery status of your cake order.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchTrackOrder(trackCode);
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Order # e.g. CLV-1001"
              className="w-52 rounded-full border border-rose-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#F45D7E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E04366]"
          >
            Track
          </button>
        </form>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {!session?.user && !trackCode && orders.length === 0 && (
        <div className="mt-10 rounded-3xl border border-rose-100 bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-[#F45D7E]" />
          <h2 className="mt-3 text-lg font-bold text-[#1F191A]">
            Sign in to view all your orders
          </h2>
          <p className="mt-1 text-sm text-[#6E6263]">
            Or enter your Order Number (like <code>CLV-1001</code>) above to track as a guest.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-full bg-[#F45D7E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#E04366]"
          >
            Sign In
          </Link>
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-3xl bg-white p-6" />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <div
              key={order._id || order.orderNumber}
              className="rounded-3xl border border-rose-100 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-50 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E7B7D]">
                    Order #{order.orderNumber}
                  </span>
                  <p className="text-sm font-bold text-[#1F191A]">
                    {order.customerName} • {order.city}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3.5 py-1 text-xs font-bold uppercase ${
                      STATUS_BADGES[order.status] || STATUS_BADGES.pending
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-extrabold text-[#1F191A]">
                    ${Number(order.total).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image || '/images/cake-chocolate.jpg'}
                        alt={item.name}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-semibold text-[#1F191A]">
                          {item.name} × {item.quantity}
                        </p>
                        {item.cakeMessage && (
                          <p className="text-xs text-[#F45D7E]">Note: {item.cakeMessage}</p>
                        )}
                      </div>
                    </div>
                    <span className="font-semibold text-[#4A3F40]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-rose-50 pt-3 text-xs text-[#6E6263]">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#F45D7E]" />
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Just now'}
                </span>
                <span className="flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-[#F45D7E]" />
                  {order.shippingAddress}
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Payment: {order.paymentMethod?.toUpperCase()} ({order.paymentStatus})
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading orders...</div>}>
        <OrdersContent />
      </Suspense>
      <Footer />
    </div>
  );
}

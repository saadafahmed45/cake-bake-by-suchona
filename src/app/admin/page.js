'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import {
  DollarSign,
  ShoppingBag,
  Cake,
  Users,
  Image as ImageIcon,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  const cards = [
    {
      label: 'Total Revenue',
      value: `$${Number(stats.totalRevenue || 0).toFixed(2)}`,
      icon: DollarSign,
      href: '/admin/orders',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders ?? 0,
      sub: `${stats.pendingOrders ?? 0} pending`,
      icon: ShoppingBag,
      href: '/admin/orders',
      color: 'bg-rose-50 text-[#F45D7E]',
    },
    {
      label: 'Cakes & Products',
      value: stats.totalProducts ?? 0,
      icon: Cake,
      href: '/admin/products',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Customers',
      value: stats.totalCustomers ?? 0,
      sub: `${stats.totalAdmins ?? 1} admins`,
      icon: Users,
      href: '/admin/customers',
      color: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Manage your bakery catalog, orders, customers, and dynamic hero banners."
      action={
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F45D7E] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04366]"
        >
          + Add Cake
        </Link>
      }
    >
      {/* Environment Connection Status */}
      {!loading && data && (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
              data.dbConnected
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {data.dbConnected ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            )}
            <span>
              MongoDB: {data.dbConnected ? 'Connected' : 'Offline (Set MONGODB_URI in .env.local)'}
            </span>
          </div>

          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
              data.dbConnected || data.cloudinaryConfigured
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-rose-100 bg-white text-[#6E6263]'
            }`}
          >
            <ImageIcon className="h-4 w-4 text-[#F45D7E]" />
            <span>
              Image Storage:{' '}
              {data.cloudinaryConfigured
                ? 'Cloudinary'
                : data.dbConnected
                ? 'MongoDB Grid/Buffer'
                : 'Local Fallback'}
            </span>
          </div>

          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
              data.oauthConfigured?.google
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-rose-100 bg-white text-[#6E6263]'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-[#F45D7E]" />
            <span>
              Google OAuth: {data.oauthConfigured?.google ? 'Active' : 'Add Keys in .env.local'}
            </span>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, href, color }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-3xl border border-rose-100 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8E7B7D]">
                {label}
              </span>
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#1F191A]">
              {loading ? '—' : value}
            </p>
            {sub && <p className="mt-1 text-xs font-medium text-[#6E6263]">{sub}</p>}
          </Link>
        ))}
      </div>

      {/* Quick Links & Recent Orders */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#1F191A]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F45D7E] hover:underline"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.recentOrders?.length ? (
            <p className="py-10 text-center text-sm text-[#6E6263]">
              No orders yet or connect MongoDB to load live orders.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-rose-100 text-xs uppercase text-[#8E7B7D]">
                    <th className="py-3">Order #</th>
                    <th className="py-3">Customer</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-50">
                  {data.recentOrders.map((order) => (
                    <tr key={order._id || order.orderNumber}>
                      <td className="py-3 font-bold text-[#1F191A]">{order.orderNumber}</td>
                      <td className="py-3 text-[#4A3F40]">{order.customerName}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-[#FDF0F2] px-2.5 py-1 text-[11px] font-bold uppercase text-[#F45D7E]">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-[#1F191A]">
                        ${Number(order.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div className="space-y-4 rounded-3xl border border-rose-100 bg-white p-6 shadow-xs lg:col-span-4">
          <h2 className="text-lg font-bold text-[#1F191A]">Quick Shortcuts</h2>
          <Link
            href="/admin/banners"
            className="flex items-center justify-between rounded-2xl bg-[#FDF0F2] p-4 transition hover:bg-rose-100/70"
          >
            <div>
              <p className="text-sm font-bold text-[#1F191A]">Dynamic Hero Banner</p>
              <p className="text-xs text-[#6E6263]">
                {stats.activeBanners ?? 1} active banner on homepage
              </p>
            </div>
            <ImageIcon className="h-5 w-5 text-[#F45D7E]" />
          </Link>

          <Link
            href="/admin/admins"
            className="flex items-center justify-between rounded-2xl bg-[#FDF9F6] p-4 ring-1 ring-rose-100 transition hover:bg-rose-50"
          >
            <div>
              <p className="text-sm font-bold text-[#1F191A]">Manage Admins</p>
              <p className="text-xs text-[#6E6263]">Add or promote bakery admins</p>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#F45D7E]" />
          </Link>

          <Link
            href="/admin/customers"
            className="flex items-center justify-between rounded-2xl bg-[#FDF9F6] p-4 ring-1 ring-rose-100 transition hover:bg-rose-50"
          >
            <div>
              <p className="text-sm font-bold text-[#1F191A]">Customer List</p>
              <p className="text-xs text-[#6E6263]">View shoppers &amp; order history</p>
            </div>
            <Users className="h-5 w-5 text-[#F45D7E]" />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}

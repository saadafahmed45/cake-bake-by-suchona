'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Cake,
  ShoppingBag,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  Store,
  LogOut,
  Menu,
  X,
  Heart,
  Lock,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Cake },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/banners', label: 'Hero Banners', icon: ImageIcon },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/admins', label: 'Admins', icon: ShieldCheck },
];

export default function AdminShell({ title, subtitle, action, children }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF9F6]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-200 border-t-[#F45D7E]" />
      </div>
    );
  }

  if (!session?.user || session.user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF9F6] px-4">
        <div className="max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-xl shadow-rose-900/5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF0F2] text-[#F45D7E]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#1F191A]">Admin Access Required</h1>
          <p className="mt-2 text-sm text-[#6E6263]">
            Please sign in with an administrator account to manage products, orders, customers, and hero banners.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="rounded-full bg-[#F45D7E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#E04366]"
            >
              Sign In as Admin
            </Link>
            <Link
              href="/"
              className="rounded-full border border-rose-200 px-6 py-2.5 text-sm font-bold text-[#1F191A]"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#1F191A] p-5 text-white">
      <div>
        <Link href="/" className="flex items-center gap-2.5 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F45D7E] text-white">
            <Heart className="h-4 w-4 fill-white" />
          </div>
          <div>
            <span
              className="block text-lg font-bold leading-none"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              CakeLuv
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-rose-300">
              Admin Studio
            </span>
          </div>
        </Link>

        <nav className="mt-8 space-y-1.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#F45D7E] text-white shadow-lg shadow-rose-950/30'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="px-3 py-1">
          <p className="truncate text-xs font-bold text-white">{session.user.name}</p>
          <p className="truncate text-[11px] text-white/50">{session.user.email}</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <Store className="h-4 w-4" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-300 hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FDF9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40"
          />
          <div className="relative z-10 w-64">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-rose-100 bg-white/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-rose-100 p-2 text-[#1F191A] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-[#1F191A] sm:text-2xl">{title}</h1>
              {subtitle && <p className="text-xs text-[#6E6263] sm:text-sm">{subtitle}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

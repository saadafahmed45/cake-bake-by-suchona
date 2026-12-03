'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Award, Heart, Smile, Headphones, Mail } from 'lucide-react';

export function TrustFooterStrip() {
  const items = [
    { icon: Award, title: '100% Quality', desc: 'Premium Ingredients' },
    { icon: Heart, title: 'Made with Love', desc: 'Handcrafted Cakes' },
    { icon: Smile, title: 'Happy Customers', desc: '10,000+ Smiles' },
    { icon: Headphones, title: 'Support 24/7', desc: "We're here for you" },
  ];

  return (
    <section className="border-t border-rose-100 bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FDF0F2] text-[#F45D7E]">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1F191A]">{title}</p>
              <p className="text-xs text-[#6E6263]">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setStatus({ ok: res.ok, msg: data.message || data.error });
      if (res.ok) setEmail('');
    } catch {
      setStatus({ ok: false, msg: 'Could not subscribe right now.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FCECEF] via-[#FDF4F6] to-[#FCECEF] px-6 py-10 shadow-sm sm:px-10">
        <div className="grid items-center gap-8 md:grid-cols-12">
          {/* Cupcake Accent */}
          <div className="hidden justify-center md:col-span-3 md:flex">
            <img
              src="/images/newsletter-cupcake.jpg"
              alt="Sweet cupcake"
              className="h-36 w-36 rounded-2xl object-cover shadow-md shadow-rose-200/60"
            />
          </div>

          {/* Copy + Form */}
          <div className="md:col-span-9">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45D7E]">
              Stay Sweet!
            </span>
            <h3 className="mt-1 text-2xl font-extrabold text-[#1F191A] sm:text-3xl">
              Subscribe &amp; Get 10% Off
            </h3>
            <p className="mt-2 max-w-xl text-sm text-[#6E6263]">
              Get exclusive offers, seasonal cake drops, and sweet surprises straight to your inbox.
            </p>

            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex max-w-lg flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-full border border-rose-200/80 bg-white py-3 pl-11 pr-4 text-sm text-[#1F191A] outline-none transition focus:border-[#F45D7E]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#F45D7E] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-rose-300/50 transition hover:bg-[#E04366] disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Subscribe'}
              </button>
            </form>

            {status && (
              <p
                className={`mt-3 text-xs font-semibold ${
                  status.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {status.msg}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#1F191A] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <span
            className="text-2xl font-bold text-white"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            CakeLuv
          </span>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            Handcrafted artisanal cakes, bento boxes, and bespoke celebration desserts made fresh daily.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link href="/shop" className="hover:text-[#F45D7E]">All Cakes</Link></li>
            <li><Link href="/shop?category=Signature+Cakes" className="hover:text-[#F45D7E]">Signature Cakes</Link></li>
            <li><Link href="/shop?category=Bento+%26+Mini" className="hover:text-[#F45D7E]">Bento &amp; Mini</Link></li>
            <li><Link href="/shop?category=Custom+Cakes" className="hover:text-[#F45D7E]">Custom Cakes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Customer Care</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link href="/orders" className="hover:text-[#F45D7E]">Track Your Order</Link></li>
            <li><Link href="/checkout" className="hover:text-[#F45D7E]">Checkout</Link></li>
            <li><Link href="/login" className="hover:text-[#F45D7E]">Sign In / Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Management</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link href="/admin" className="hover:text-[#F45D7E]">Admin Dashboard</Link></li>
            <li><Link href="/admin/products" className="hover:text-[#F45D7E]">Product Manager</Link></li>
            <li><Link href="/admin/banners" className="hover:text-[#F45D7E]">Hero Banner Studio</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} CakeLuv Bakery. Crafted with love.
      </div>
    </footer>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { signIn, getProviders } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Heart, Mail, Lock, User, Shield } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [providers, setProviders] = useState({});
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProviders().then((res) => setProviders(res || {})).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Registration failed.');
          setLoading(false);
          return;
        }
      }

      const result = await signIn('credentials', {
        redirect: false,
        email: form.email,
        password: form.password,
      });

      if (result?.error) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setMode('login');
    setForm({ name: '', email: 'admin@cakeluv.com', password: 'admin123' });
  };

  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />

      <main className="mx-auto flex max-w-md flex-col px-4 py-14">
        <div className="rounded-3xl border border-rose-100 bg-white p-8 shadow-xl shadow-rose-900/5">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0F2] text-[#F45D7E]">
              <Heart className="h-6 w-6 fill-[#F45D7E]" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[#1F191A]">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="mt-1 text-sm text-[#6E6263]">
              {mode === 'login'
                ? 'Sign in to manage orders or access the bakery admin.'
                : 'Join CakeLuv for faster checkout & sweet rewards.'}
            </p>
          </div>

          {/* OAuth Providers */}
          {(providers.google || providers.github) && (
            <div className="mt-6 space-y-2.5">
              {providers.google && (
                <button
                  type="button"
                  onClick={() => signIn('google', { callbackUrl: '/' })}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full border border-rose-200 bg-white py-2.5 text-sm font-semibold text-[#1F191A] transition hover:bg-rose-50"
                >
                  <span>Continue with Google</span>
                </button>
              )}
              {providers.github && (
                <button
                  type="button"
                  onClick={() => signIn('github', { callbackUrl: '/' })}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full border border-rose-200 bg-white py-2.5 text-sm font-semibold text-[#1F191A] transition hover:bg-rose-50"
                >
                  <span>Continue with GitHub</span>
                </button>
              )}
              <div className="relative py-2 text-center text-xs text-[#9E8E90]">
                <span className="bg-white px-2">OR</span>
                <div className="absolute left-0 top-1/2 -z-10 h-px w-full bg-rose-100" />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Full Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ayesha Rahman"
                    className="w-full rounded-xl border border-rose-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#4A3F40]">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-rose-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#4A3F40]">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
                <input
                  required
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-rose-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#F45D7E] py-3 text-sm font-bold text-white shadow-md shadow-rose-300/50 transition hover:bg-[#E04366] disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          {/* Toggle Mode */}
          <p className="mt-5 text-center text-xs text-[#6E6263]">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-bold text-[#F45D7E] hover:underline"
            >
              {mode === 'login' ? 'Register' : 'Sign In'}
            </button>
          </p>

          {/* Demo Admin Helper */}
          <div className="mt-6 rounded-2xl border border-rose-100 bg-[#FDF9F6] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs">
                <p className="flex items-center gap-1 font-bold text-[#1F191A]">
                  <Shield className="h-3.5 w-3.5 text-[#F45D7E]" />
                  Demo Admin Access
                </p>
                <p className="mt-0.5 text-[11px] text-[#6E6263]">
                  admin@cakeluv.com / admin123
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#F45D7E] ring-1 ring-rose-200 hover:bg-[#FDF0F2]"
              >
                Fill
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

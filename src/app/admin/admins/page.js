'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import { Plus, ShieldCheck, UserMinus, X } from 'lucide-react';

export default function AdminManagePage() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users?role=admin');
      const data = await res.json();
      setAdmins(data.users || []);
    } catch {
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role: 'admin' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not create admin.');
    } else {
      setModalOpen(false);
      setForm({ name: '', email: '', password: '', phone: '' });
      loadAdmins();
    }
  };

  const demoteAdmin = async (u) => {
    if (!confirm(`Demote ${u.name} to customer?`)) return;
    const res = await fetch(`/api/users/${u._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'customer' }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Cannot update role');
      return;
    }
    loadAdmins();
  };

  return (
    <AdminShell
      title="Admin Management"
      subtitle="Add new store administrators or manage existing admin permissions."
      action={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F45D7E] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04366]"
        >
          <Plus className="h-4 w-4" />
          Add Admin
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full rounded-3xl bg-white p-10 text-center text-sm text-[#6E6263]">
            Loading admins...
          </div>
        ) : (
          admins.map((u) => (
            <div
              key={u._id}
              className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF0F2] text-[#F45D7E]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1F191A]">{u.name}</h3>
                    <p className="text-xs text-[#6E6263]">{u.email}</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#1F191A] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  Admin
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-rose-50 pt-3 text-xs text-[#6E6263]">
                <span>{u.phone || 'No phone set'}</span>
                <button
                  type="button"
                  onClick={() => demoteAdmin(u)}
                  className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  Demote
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <h2 className="text-lg font-extrabold text-[#1F191A]">Create New Admin</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#6E6263] hover:bg-rose-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Full Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Password *</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Phone (Optional)</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-rose-200 px-5 py-2 text-xs font-bold text-[#4A3F40]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#F45D7E] px-6 py-2 text-xs font-bold text-white hover:bg-[#E04366]"
                >
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

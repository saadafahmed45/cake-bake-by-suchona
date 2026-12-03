'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import { Search, Shield, Trash2 } from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?role=customer&search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setCustomers(data.users || []);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const promoteToAdmin = async (user) => {
    if (!confirm(`Promote ${user.name} to Admin?`)) return;
    await fetch(`/api/users/${user._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'admin' }),
    });
    loadCustomers();
  };

  const deleteCustomer = async (user) => {
    if (!confirm(`Remove customer ${user.name}?`)) return;
    await fetch(`/api/users/${user._id}`, { method: 'DELETE' });
    loadCustomers();
  };

  return (
    <AdminShell
      title="Customers Management"
      subtitle="View registered shoppers, order counts, total spending, and account actions."
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name or email..."
            className="w-full rounded-full border border-rose-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
          />
        </div>
        <span className="text-xs font-semibold text-[#6E6263]">{customers.length} customers</span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rose-100 bg-[#FDF9F6] text-xs uppercase text-[#8E7B7D]">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Provider</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Total Spent</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#6E6263]">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#6E6263]">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((u) => (
                  <tr key={u._id} className="hover:bg-[#FDF9F6]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#1F191A]">{u.name}</p>
                      <p className="text-xs text-[#6E6263]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold uppercase text-[#F45D7E]">
                        {u.provider || 'credentials'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#1F191A]">
                      {u.orderCount ?? 0}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-emerald-700">
                      ${Number(u.totalSpent || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => promoteToAdmin(u)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-bold text-[#4A3F40] hover:border-[#F45D7E] hover:text-[#F45D7E]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          Make Admin
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomer(u)}
                          className="rounded-xl border border-rose-100 p-2 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import CloudinaryUploadButton from '@/components/CloudinaryUploadButton';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  compareAtPrice: '',
  category: 'Signature Cakes',
  occasion: 'Birthday',
  badge: '',
  stock: '20',
  weight: '1 kg (Serves 8-10)',
  flavorsText: 'Vanilla Bean, Belgian Chocolate',
  imageUrl: '/images/cake-chocolate.jpg',
  isBestSeller: false,
  isTrending: true,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products?includeInactive=true');
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      description: p.description || '',
      price: String(p.price ?? ''),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      category: p.category || 'Signature Cakes',
      occasion: p.occasion || 'Birthday',
      badge: p.badge || '',
      stock: String(p.stock ?? 20),
      weight: p.weight || '1 kg (Serves 8-10)',
      flavorsText: (p.flavors || []).join(', '),
      imageUrl: p.images?.[0] || '/images/cake-chocolate.jpg',
      isBestSeller: Boolean(p.isBestSeller),
      isTrending: Boolean(p.isTrending),
      isActive: p.isActive !== false,
    });
    setFeedback('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      category: form.category,
      occasion: form.occasion,
      badge: form.badge,
      stock: Number(form.stock || 0),
      weight: form.weight,
      flavors: form.flavorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: [form.imageUrl || '/images/cake-chocolate.jpg'],
      isBestSeller: form.isBestSeller,
      isTrending: form.isTrending,
      isActive: form.isActive,
    };

    try {
      const res = await fetch(editingId ? `/api/products/${editingId}` : '/api/products', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Could not save product.');
      } else {
        setModalOpen(false);
        await loadProducts();
      }
    } catch {
      setFeedback('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    loadProducts();
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminShell
      title="Products & Cakes"
      subtitle="Add new cakes, upload photos to MongoDB, and manage stock & badges."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F45D7E] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04366]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      }
    >
      {/* Search Bar */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-rose-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
          />
        </div>
        <span className="text-xs font-semibold text-[#6E6263]">
          {filtered.length} product(s)
        </span>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rose-100 bg-[#FDF9F6] text-xs uppercase text-[#8E7B7D]">
                <th className="px-5 py-3.5">Cake</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Flags</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#6E6263]">
                    Loading products...
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FDF9F6]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0] || '/images/cake-chocolate.jpg'}
                          alt={p.name}
                          className="h-12 w-12 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-bold text-[#1F191A]">{p.name}</p>
                          <p className="text-xs text-[#8E7B7D]">{p.occasion}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#4A3F40]">
                      {p.category}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#1F191A]">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold">
                      <span
                        className={`rounded-full px-2.5 py-1 ${
                          p.stock > 5
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {p.stock} left
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {p.isBestSeller && (
                          <span className="rounded-full bg-[#FDF0F2] px-2 py-0.5 text-[10px] font-bold text-[#F45D7E]">
                            Best Seller
                          </span>
                        )}
                        {p.isTrending && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            Trending
                          </span>
                        )}
                        {!p.isActive && (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500">
                            Hidden
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-xl border border-rose-100 p-2 text-[#4A3F40] hover:border-[#F45D7E] hover:text-[#F45D7E]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id, p.name)}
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <h2 className="text-lg font-extrabold text-[#1F191A]">
                {editingId ? 'Edit Product' : 'Add New Cake'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#6E6263] hover:bg-rose-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedback && (
              <div className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {feedback}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {/* Image Upload + Preview */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-rose-100 bg-[#FDF9F6] p-4">
                <img
                  src={form.imageUrl || '/images/cake-chocolate.jpg'}
                  alt="Preview"
                  className="h-20 w-20 rounded-2xl object-cover shadow-xs"
                />
                <div className="flex-1 space-y-2">
                  <CloudinaryUploadButton
                    onUploaded={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
                    label="Upload Cake Image"
                  />
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Or paste image URL"
                    className="w-full rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Badge (Optional)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="e.g. BEST SELLER"
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Price ($) *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Compare At Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.compareAtPrice}
                    onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  >
                    <option>Signature Cakes</option>
                    <option>Bento &amp; Mini</option>
                    <option>Custom Cakes</option>
                    <option>Cupcakes</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Occasion</label>
                  <select
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  >
                    <option>Birthday</option>
                    <option>Anniversary</option>
                    <option>Wedding</option>
                    <option>Kids</option>
                    <option>Corporate</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Stock</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Weight / Size</label>
                  <input
                    type="text"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A3F40]">
                  Flavors (comma separated)
                </label>
                <input
                  type="text"
                  value={form.flavorsText}
                  onChange={(e) => setForm({ ...form, flavorsText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-[#1F191A]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    className="accent-[#F45D7E]"
                  />
                  Show in Best Sellers
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                    className="accent-[#F45D7E]"
                  />
                  Show in Trending Now
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-[#F45D7E]"
                  />
                  Active on Storefront
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-rose-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-rose-200 px-5 py-2 text-xs font-bold text-[#4A3F40]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#F45D7E] px-6 py-2 text-xs font-bold text-white hover:bg-[#E04366] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Cake' : 'Create Cake'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

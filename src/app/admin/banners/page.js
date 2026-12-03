'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import CloudinaryUploadButton from '@/components/CloudinaryUploadButton';
import { Plus, Pencil, Trash2, X, Eye, EyeOff } from 'lucide-react';

const EMPTY_BANNER = {
  title: '',
  badgeText: 'FRESH & DELICIOUS CAKES',
  headline: 'Made with love, just for',
  highlightText: 'you',
  subtitle: 'Beautifully crafted cakes for every celebration, made with the finest ingredients.',
  ctaPrimaryText: 'SHOP NOW',
  ctaPrimaryLink: '/shop',
  ctaSecondaryText: 'CUSTOM CAKES',
  ctaSecondaryLink: '/shop?category=Custom+Cakes',
  imageUrl: '/images/hero-cake.jpg',
  promoBadgeText: 'SAME DAY DELIVERY',
  socialProofText: 'Loved by 10,000+ customers',
  ratingText: '4.9 (2,345 reviews)',
  isActive: true,
  sortOrder: 1,
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [saving, setSaving] = useState(false);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/banners?all=true');
      const data = await res.json();
      setBanners(data.banners || []);
    } catch {
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_BANNER);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({
      title: b.title || '',
      badgeText: b.badgeText || '',
      headline: b.headline || '',
      highlightText: b.highlightText || '',
      subtitle: b.subtitle || '',
      ctaPrimaryText: b.ctaPrimaryText || 'SHOP NOW',
      ctaPrimaryLink: b.ctaPrimaryLink || '/shop',
      ctaSecondaryText: b.ctaSecondaryText || '',
      ctaSecondaryLink: b.ctaSecondaryLink || '/shop',
      imageUrl: b.imageUrl || '/images/hero-cake.jpg',
      promoBadgeText: b.promoBadgeText || '',
      socialProofText: b.socialProofText || '',
      ratingText: b.ratingText || '',
      isActive: Boolean(b.isActive),
      sortOrder: b.sortOrder || 1,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(editingId ? `/api/banners/${editingId}` : '/api/banners', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setModalOpen(false);
        await loadBanners();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b) => {
    await fetch(`/api/banners/${b._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    loadBanners();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this hero banner?')) return;
    await fetch(`/api/banners/${id}`, { method: 'DELETE' });
    loadBanners();
  };

  return (
    <AdminShell
      title="Dynamic Hero Banners"
      subtitle="Control the homepage hero banner text, buttons, promo seal, and hero image live."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F45D7E] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04366]"
        >
          <Plus className="h-4 w-4" />
          New Hero Banner
        </button>
      }
    >
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-[#6E6263]">
          Loading banners...
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b._id}
              className={`overflow-hidden rounded-3xl border bg-white shadow-xs transition ${
                b.isActive ? 'border-[#F45D7E]/50 ring-2 ring-[#F45D7E]/15' : 'border-rose-100 opacity-75'
              }`}
            >
              <div className="relative h-52 bg-linear-to-br from-[#FFF9F7] to-[#FCE6EC] p-5">
                <div className="flex h-full items-center justify-between gap-4">
                  <div className="max-w-[55%]">
                    <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#F45D7E]">
                      {b.badgeText}
                    </span>
                    <h3 className="mt-2 line-clamp-2 text-lg font-extrabold text-[#1F191A]">
                      {b.headline} <span className="text-[#F45D7E]">{b.highlightText}</span>
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#6E6263]">{b.subtitle}</p>
                  </div>
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="h-36 w-36 rounded-2xl object-cover shadow-md"
                  />
                </div>

                <span
                  className={`absolute left-4 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    b.isActive ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {b.isActive ? 'Active on Homepage' : 'Inactive'}
                </span>
              </div>

              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-sm font-bold text-[#1F191A]">{b.title}</p>
                  <p className="text-xs text-[#6E6263]">Order: #{b.sortOrder}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-bold text-[#4A3F40] hover:border-[#F45D7E] hover:text-[#F45D7E]"
                  >
                    {b.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {b.isActive ? 'Disable' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="rounded-xl border border-rose-100 p-2 text-[#4A3F40] hover:text-[#F45D7E]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
                    className="rounded-xl border border-rose-100 p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <h2 className="text-lg font-extrabold text-[#1F191A]">
                {editingId ? 'Edit Hero Banner' : 'Create Hero Banner'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#6E6263] hover:bg-rose-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-rose-100 bg-[#FDF9F6] p-4">
                <img
                  src={form.imageUrl}
                  alt="Hero preview"
                  className="h-20 w-28 rounded-2xl object-cover shadow-xs"
                />
                <div className="flex-1 space-y-2">
                  <CloudinaryUploadButton
                    onUploaded={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
                    label="Upload Hero Image"
                  />
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="w-full rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Banner Name (Internal) *</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Top Pill Badge</label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Headline *</label>
                  <input
                    required
                    type="text"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Pink Highlight Word</label>
                  <input
                    type="text"
                    value={form.highlightText}
                    onChange={(e) => setForm({ ...form, highlightText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A3F40]">Subtitle</label>
                <textarea
                  rows={2}
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Primary Button Text</label>
                  <input
                    type="text"
                    value={form.ctaPrimaryText}
                    onChange={(e) => setForm({ ...form, ctaPrimaryText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Primary Button Link</label>
                  <input
                    type="text"
                    value={form.ctaPrimaryLink}
                    onChange={(e) => setForm({ ...form, ctaPrimaryLink: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Secondary Button Text</label>
                  <input
                    type="text"
                    value={form.ctaSecondaryText}
                    onChange={(e) => setForm({ ...form, ctaSecondaryText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Floating Seal Text</label>
                  <input
                    type="text"
                    value={form.promoBadgeText}
                    onChange={(e) => setForm({ ...form, promoBadgeText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Social Proof Text</label>
                  <input
                    type="text"
                    value={form.socialProofText}
                    onChange={(e) => setForm({ ...form, socialProofText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4A3F40]">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2 text-sm outline-none focus:border-[#F45D7E]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-[#1F191A]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#F45D7E]"
                />
                Show on Storefront Homepage
              </label>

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
                  {saving ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

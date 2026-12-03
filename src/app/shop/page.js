'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer, { TrustFooterStrip } from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';

const CATEGORIES = ['All', 'Signature Cakes', 'Bento & Mini', 'Custom Cakes', 'Cupcakes'];
const OCCASIONS = ['All', 'Birthday', 'Anniversary', 'Wedding', 'Kids', 'Corporate'];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [occasion, setOccasion] = useState(searchParams.get('occasion') || 'All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setCategory(searchParams.get('category') || 'All');
    setOccasion(searchParams.get('occasion') || 'All');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (occasion !== 'All') params.set('occasion', occasion);
        if (search.trim()) params.set('search', search.trim());
        if (searchParams.get('filter') === 'bestsellers') params.set('bestSeller', 'true');
        if (searchParams.get('filter') === 'trending') params.set('trending', 'true');

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (active) {
          setProducts(data.products || []);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [category, occasion, search, searchParams]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
    return 0;
  });

  const resetFilters = () => {
    setCategory('All');
    setOccasion('All');
    setSearch('');
    router.push('/shop');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-rose-100 pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F45D7E]">
            <Sparkles className="h-3.5 w-3.5" />
            Handcrafted Bakery Menu
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#1F191A] sm:text-4xl">
            Explore Our Cakes
          </h1>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E8E90]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search flavor or cake..."
              className="w-56 rounded-full border border-rose-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F45D7E]"
            />
          </div>

          <div className="flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3.5 py-2 text-sm">
            <SlidersHorizontal className="h-4 w-4 text-[#F45D7E]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-sm font-medium text-[#1F191A] outline-none"
            >
              <option value="newest">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-xs font-bold uppercase tracking-wider text-[#6E6263]">
            Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#F45D7E] text-white shadow-sm'
                  : 'border border-rose-100 bg-white text-[#4A3F40] hover:border-[#F45D7E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-xs font-bold uppercase tracking-wider text-[#6E6263]">
            Occasion:
          </span>
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setOccasion(occ)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                occasion === occ
                  ? 'bg-[#1F191A] text-white'
                  : 'border border-rose-100 bg-white text-[#4A3F40] hover:border-[#F45D7E]'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-rose-100 bg-white p-4"
            >
              <div className="aspect-square rounded-xl bg-rose-50" />
              <div className="mt-4 h-4 w-2/3 rounded bg-rose-50" />
              <div className="mt-2 h-4 w-1/3 rounded bg-rose-50" />
            </div>
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="mt-14 rounded-3xl border border-rose-100 bg-white p-12 text-center">
          <p className="text-lg font-bold text-[#1F191A]">No cakes matched your filter</p>
          <p className="mt-1 text-sm text-[#6E6263]">
            Try clearing filters or searching for another flavor.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#F45D7E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#E04366]"
          >
            Show All Cakes
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading cakes...</div>}>
        <ShopContent />
      </Suspense>
      <TrustFooterStrip />
      <Footer />
    </div>
  );
}

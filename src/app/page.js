import Link from 'next/link';
import {
  Truck,
  Sparkles,
  ShieldCheck,
  Gift,
  ArrowRight,
  Flame,
  Cake,
  Heart,
  Gem,
  Smile,
  Briefcase,
  LayoutGrid,
} from 'lucide-react';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData, DEFAULT_BANNERS, DEFAULT_PRODUCTS } from '@/lib/seedData';
import HeroBanner from '@/models/HeroBanner';
import Product from '@/models/Product';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import ProductCard from '@/components/ProductCard';
import Footer, { NewsletterBanner, TrustFooterStrip } from '@/components/Footer';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    await ensureSeedData();

    const [banners, products] = await Promise.all([
      HeroBanner.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean(),
      Product.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
    ]);

    return {
      banners: JSON.parse(JSON.stringify(banners.length > 0 ? banners : DEFAULT_BANNERS.slice(0, 1))),
      products: JSON.parse(JSON.stringify(products)),
    };
  } catch {
    return {
      banners: DEFAULT_BANNERS.filter((b) => b.isActive),
      products: DEFAULT_PRODUCTS,
    };
  }
}

export default async function HomePage() {
  const { banners, products } = await getHomeData();

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const trending = products.filter((p) => p.isTrending).slice(0, 5);

  const fallbackBest = bestSellers.length > 0 ? bestSellers : products.slice(0, 4);
  const fallbackTrend = trending.length > 0 ? trending : products.slice(0, 5);

  const valueProps = [
    { icon: Truck, title: 'Same Day Delivery', desc: 'Order before 2PM' },
    { icon: Sparkles, title: 'Fresh Ingredients', desc: 'Premium & natural' },
    { icon: ShieldCheck, title: 'Secure Payment', desc: '100% safe & secure' },
    { icon: Gift, title: 'Beautiful Packaging', desc: 'Made with care' },
  ];

  const occasions = [
    { label: 'Birthday', icon: Cake, href: '/shop?occasion=Birthday' },
    { label: 'Anniversary', icon: Heart, href: '/shop?occasion=Anniversary' },
    { label: 'Wedding', icon: Gem, href: '/shop?occasion=Wedding' },
    { label: 'Kids', icon: Smile, href: '/shop?occasion=Kids' },
    { label: 'Corporate', icon: Briefcase, href: '/shop?occasion=Corporate' },
    { label: 'All Occasions', icon: LayoutGrid, href: '/shop' },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />

      {/* Dynamic Hero Banner from MongoDB */}
      <HeroSection banners={banners} />

      {/* Floating Value-Props Bar */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-rose-100/80 bg-white p-5 shadow-lg shadow-rose-900/[0.04] sm:p-6 md:grid-cols-4">
          {valueProps.map(({ icon: Icon, title, desc }) => (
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

      {/* Best Sellers */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold uppercase tracking-wider text-[#1F191A] sm:text-xl">
            Best Sellers
          </h2>
          <Link
            href="/shop?filter=bestsellers"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E6263] transition hover:text-[#F45D7E]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {fallbackBest.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* Trending Now */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold uppercase tracking-wider text-[#1F191A] sm:text-xl">
            <span>Trending Now</span>
            <Flame className="h-5 w-5 fill-[#F45D7E] text-[#F45D7E]" />
          </h2>
          <Link
            href="/shop?filter=trending"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E6263] transition hover:text-[#F45D7E]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {fallbackTrend.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} compact />
          ))}
        </div>
      </section>

      {/* Shop by Occasion Strip */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="rounded-3xl border border-rose-100/80 bg-[#FDF0F2]/80 px-4 py-7 sm:px-8">
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
            {occasions.map(({ label, icon: Icon, href }) => (
              <Link
                key={label}
                href={href}
                className="group flex flex-col items-center gap-2.5 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#F45D7E] shadow-sm shadow-rose-200/60 transition-all group-hover:-translate-y-1 group-hover:bg-[#F45D7E] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-[#4A3F40] group-hover:text-[#F45D7E]">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Banner */}
      <NewsletterBanner />

      {/* Bottom Trust Strip + Footer */}
      <TrustFooterStrip />
      <Footer />
    </div>
  );
}

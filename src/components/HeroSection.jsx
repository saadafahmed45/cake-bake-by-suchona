'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, Star, Truck, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HeroSection({ banners = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const list = banners.length > 0 ? banners : [];
  const current = list[activeIndex] || list[0];

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % list.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [list.length]);

  if (!current) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF9F7] via-[#FDF0F3] to-[#FCE6EC] pb-16 pt-8 sm:pb-24 sm:pt-12">
      {/* Subtle decorative radial glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#F45D7E]/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-amber-200/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F45D7E] shadow-xs backdrop-blur-xs">
            <Heart className="h-3 w-3 fill-[#F45D7E]" />
            <span>{current.badgeText || 'FRESH & DELICIOUS CAKES'}</span>
          </div>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1F191A] sm:text-5xl lg:text-[54px]">
            {current.headline}{' '}
            {current.highlightText && (
              <span className="text-[#F45D7E]">{current.highlightText}</span>
            )}
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#6E6263] sm:text-lg">
            {current.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href={current.ctaPrimaryLink || '/shop'}
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D7E] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-rose-300/60 transition hover:-translate-y-0.5 hover:bg-[#E04366]"
            >
              <span>{current.ctaPrimaryText || 'SHOP NOW'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {current.ctaSecondaryText && (
              <Link
                href={current.ctaSecondaryLink || '/shop?category=Custom+Cakes'}
                className="inline-flex items-center rounded-full border border-rose-200 bg-white/90 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#1F191A] shadow-xs transition hover:border-[#F45D7E] hover:text-[#F45D7E]"
              >
                {current.ctaSecondaryText}
              </Link>
            )}
          </div>

          {/* Social Proof */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-2.5">
              {['A', 'S', 'R', 'M'].map((letter, idx) => (
                <span
                  key={letter}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-xs ${
                    ['bg-rose-400', 'bg-amber-400', 'bg-pink-500', 'bg-emerald-400'][idx]
                  }`}
                >
                  {letter}
                </span>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-[#1F191A]">
                {current.socialProofText || 'Loved by 10,000+ customers'}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#6E6263]">
                  {current.ratingText || '4.9 (2,345 reviews)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Showcase Image */}
        <div className="relative flex justify-center lg:col-span-6">
          <div className="relative w-full max-w-lg">
            <div className="overflow-hidden rounded-[2rem] border-4 border-white/80 bg-white shadow-2xl shadow-rose-900/10">
              <img
                src={current.imageUrl || '/images/hero-cake.jpg'}
                alt={current.title || 'Featured cake'}
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>

            {/* Floating Circular Delivery Seal */}
            {current.promoBadgeText && (
              <div className="animate-float-slow absolute -bottom-3 right-4 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#F45D7E]/60 bg-white/95 p-2 text-center shadow-xl shadow-rose-900/10 backdrop-blur-xs sm:right-6">
                <Truck className="h-5 w-5 text-[#F45D7E]" />
                <span className="mt-1 text-[9px] font-extrabold uppercase leading-tight tracking-wider text-[#F45D7E]">
                  {current.promoBadgeText}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Multi-banner Slider Controls (shown when Admin enables >1 hero banners) */}
      {list.length > 1 && (
        <div className="relative mx-auto mt-8 flex max-w-7xl items-center justify-center gap-3 px-4">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + list.length) % list.length)}
            className="rounded-full bg-white/80 p-1.5 text-[#4A3F40] shadow-xs hover:bg-white hover:text-[#F45D7E]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            {list.map((b, idx) => (
              <button
                key={b._id || idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex ? 'w-7 bg-[#F45D7E]' : 'w-2 bg-rose-300/70'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % list.length)}
            className="rounded-full bg-white/80 p-1.5 text-[#4A3F40] shadow-xs hover:bg-white hover:text-[#F45D7E]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

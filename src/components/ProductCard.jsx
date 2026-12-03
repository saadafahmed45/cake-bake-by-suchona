'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product, compact = false }) {
  const { addItem, toggleWishlist, isWishlisted } = useCart();
  const liked = isWishlisted(product);
  const productUrl = `/products/${product.slug || product._id}`;

  return (
    <div className="group relative flex flex-col rounded-2xl border border-rose-100/70 bg-white p-3.5 shadow-sm shadow-rose-900/[0.03] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-900/[0.07]">
      {/* Image Box */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#FAF6F4]">
        {product.badge && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#F45D7E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label="Save to favorites"
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#6E6263] shadow-xs backdrop-blur-xs transition hover:scale-110 hover:text-[#F45D7E]"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-[#F45D7E] text-[#F45D7E]' : ''}`} />
        </button>

        <Link href={productUrl} className="block h-full w-full">
          <img
            src={product.images?.[0] || '/images/cake-chocolate.jpg'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Info */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between">
        <div>
          <Link href={productUrl}>
            <h3 className="line-clamp-1 text-sm font-bold text-[#1F191A] transition-colors group-hover:text-[#F45D7E]">
              {product.name}
            </h3>
          </Link>

          {!compact && (
            <div className="mt-1 flex items-center gap-1 text-xs text-[#6E6263]">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-amber-400" />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[#8E7B7D]">
                ({product.reviewsCount || 120})
              </span>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-[#1F191A]">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <span className="text-xs text-[#9E8E90] line-through">
                ${Number(product.compareAtPrice).toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addItem(product, 1)}
            aria-label={`Add ${product.name} to cart`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F45D7E] text-white shadow-sm shadow-rose-300/60 transition-all hover:scale-105 hover:bg-[#E04366] active:scale-95"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

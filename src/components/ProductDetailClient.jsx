'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import {
  Star,
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';

export default function ProductDetailClient({ product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isWishlisted, setIsDrawerOpen } = useCart();
  const [selectedImage, setSelectedImage] = useState(
    product.images?.[0] || '/images/cake-chocolate.jpg'
  );
  const [quantity, setQuantity] = useState(1);
  const [cakeMessage, setCakeMessage] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState(product.flavors?.[0] || '');

  const liked = isWishlisted(product);

  const handleAddToBag = () => {
    const note = [selectedFlavor && `Flavor: ${selectedFlavor}`, cakeMessage.trim()]
      .filter(Boolean)
      .join(' • ');
    addItem(product, quantity, note);
    setIsDrawerOpen(true);
  };

  const handleBuyNow = () => {
    const note = [selectedFlavor && `Flavor: ${selectedFlavor}`, cakeMessage.trim()]
      .filter(Boolean)
      .join(' • ');
    addItem(product, quantity, note);
    router.push('/checkout');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6263] hover:text-[#F45D7E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white p-3 shadow-sm">
            <img
              src={selectedImage}
              alt={product.name}
              className="aspect-square w-full rounded-2xl object-cover"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img ? 'border-[#F45D7E]' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#FDF0F2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F45D7E]">
              {product.category}
            </span>
            {product.occasion && (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6E6263] ring-1 ring-rose-100">
                {product.occasion}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold text-[#1F191A] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <span className="text-sm font-medium text-[#6E6263]">
              {product.rating || 4.9} ({product.reviewsCount || 120} reviews)
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              {product.stock > 0 ? `In Stock (${product.stock})` : 'Made to Order'}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#1F191A]">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <span className="text-lg text-[#9E8E90] line-through">
                ${Number(product.compareAtPrice).toFixed(2)}
              </span>
            )}
            <span className="text-xs font-medium text-[#6E6263]">• {product.weight}</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#574C4D] sm:text-base">
            {product.description}
          </p>

          {/* Flavor Picker */}
          {product.flavors?.length > 0 && (
            <div className="mt-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1F191A]">
                Select Flavor
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.flavors.map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setSelectedFlavor(fl)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      selectedFlavor === fl
                        ? 'bg-[#1F191A] text-white'
                        : 'border border-rose-200 bg-white text-[#4A3F40] hover:border-[#F45D7E]'
                    }`}
                  >
                    {fl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Cake Message */}
          <div className="mt-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1F191A]">
              Message on Cake (Optional)
            </label>
            <input
              type="text"
              maxLength={45}
              value={cakeMessage}
              onChange={(e) => setCakeMessage(e.target.value)}
              placeholder="e.g. Happy Birthday Sarah!"
              className="mt-2 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#F45D7E]"
            />
          </div>

          {/* Quantity + Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-rose-200 bg-white px-4 py-2.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-[#4A3F40] hover:text-[#F45D7E]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[24px] text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="text-[#4A3F40] hover:text-[#F45D7E]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F45D7E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-300/60 transition hover:bg-[#E04366]"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="rounded-full border border-[#1F191A] bg-[#1F191A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#352C2D]"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-200 bg-white text-[#6E6263] hover:text-[#F45D7E]"
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-[#F45D7E] text-[#F45D7E]' : ''}`} />
            </button>
          </div>

          {/* Guarantees */}
          <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-rose-100 bg-white p-4">
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-[#F45D7E]" />
              <div className="text-xs">
                <p className="font-bold text-[#1F191A]">Same-Day Delivery</p>
                <p className="text-[#6E6263]">Free over $50</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-[#F45D7E]" />
              <div className="text-xs">
                <p className="font-bold text-[#1F191A]">100% Freshly Baked</p>
                <p className="text-[#6E6263]">Prepared to order</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

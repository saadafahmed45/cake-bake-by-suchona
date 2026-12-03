'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer() {
  const { items, subtotal, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem } = useCart();

  if (!isDrawerOpen) return null;

  const freeShippingThreshold = 50;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setIsDrawerOpen(false)}
        className="fixed inset-0 bg-black/35 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FDF9F6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-rose-100 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#F45D7E]" />
            <h2 className="text-lg font-bold text-[#1F191A]">Your Sweet Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            className="rounded-full p-2 text-[#6E6263] hover:bg-rose-50 hover:text-[#1F191A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="border-b border-rose-100 bg-[#FDF0F2]/70 px-6 py-3">
          <p className="text-xs font-medium text-[#4A3F40]">
            {remaining === 0
              ? 'Yay! You unlocked FREE same-day delivery!'
              : `Add $${remaining.toFixed(2)} more for FREE same-day delivery`}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-rose-200/70">
            <div
              className="h-full rounded-full bg-[#F45D7E] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FDF0F2] text-[#F45D7E]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-[#1F191A]">Your bag is empty</p>
              <p className="mt-1 text-sm text-[#6E6263]">
                Explore our handcrafted cakes and add your favorites!
              </p>
              <Link
                href="/shop"
                onClick={() => setIsDrawerOpen(false)}
                className="mt-5 rounded-full bg-[#F45D7E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#E04366]"
              >
                Browse Cakes
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.cakeMessage || ''}`}
                  className="flex gap-4 rounded-2xl border border-rose-100/80 bg-white p-3.5 shadow-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-[#FAF6F4] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#1F191A]">{item.name}</h3>
                        {item.cakeMessage && (
                          <p className="mt-0.5 text-[11px] text-[#F45D7E]">
                            Note: &ldquo;{item.cakeMessage}&rdquo;
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.cakeMessage)}
                        className="text-[#9E8E90] hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-rose-100 bg-[#FDF9F6] px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1, item.cakeMessage)
                          }
                          className="p-1 text-[#4A3F40] hover:text-[#F45D7E]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[18px] text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1, item.cakeMessage)
                          }
                          className="p-1 text-[#4A3F40] hover:text-[#F45D7E]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#1F191A]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-rose-100 bg-white px-6 py-5">
            <div className="flex items-center justify-between text-sm text-[#6E6263]">
              <span>Subtotal</span>
              <span className="text-lg font-extrabold text-[#1F191A]">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#8E7B7D]">
              Shipping &amp; promo codes calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={() => setIsDrawerOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#F45D7E] py-3.5 text-sm font-bold text-white shadow-md shadow-rose-300/50 transition hover:bg-[#E04366]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

'use client';

import { SessionProvider } from 'next-auth/react';
import { CartProvider, useCart } from '@/context/CartContext';
import CartDrawer from '@/components/CartDrawer';
import { CheckCircle2, AlertCircle } from 'lucide-react';

function ToastNotification() {
  const { toast } = useCart();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-2.5 rounded-full bg-[#1F191A] px-5 py-3 text-sm font-medium text-white shadow-xl shadow-black/15 transition-all">
      {toast.type === 'error' ? (
        <AlertCircle className="h-4 w-4 text-rose-400" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-[#F45D7E]" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <CartProvider>
        {children}
        <CartDrawer />
        <ToastNotification />
      </CartProvider>
    </SessionProvider>
  );
}

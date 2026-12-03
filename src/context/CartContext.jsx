'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cakeluv_cart');
      const savedWish = localStorage.getItem('cakeluv_wishlist');
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('cakeluv_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('cakeluv_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev ? null : prev));
    }, 2800);
  }, []);

  const addItem = useCallback(
    (product, quantity = 1, cakeMessage = '') => {
      const productId = String(product._id || product.id || product.slug);
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.productId === productId && (i.cakeMessage || '') === (cakeMessage || '')
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId,
            slug: product.slug,
            name: product.name,
            price: Number(product.price),
            image: product.images?.[0] || '/images/cake-chocolate.jpg',
            quantity,
            cakeMessage,
          },
        ];
      });
      showToast(`Added "${product.name}" to your bag`);
    },
    [showToast]
  );

  const removeItem = useCallback((productId, cakeMessage = '') => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && (i.cakeMessage || '') === (cakeMessage || ''))
      )
    );
  }, []);

  const updateQuantity = useCallback((productId, quantity, cakeMessage = '') => {
    if (quantity <= 0) {
      setItems((prev) =>
        prev.filter(
          (i) => !(i.productId === productId && (i.cakeMessage || '') === (cakeMessage || ''))
        )
      );
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && (i.cakeMessage || '') === (cakeMessage || '')
          ? { ...i, quantity }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      const id = String(product._id || product.id || product.slug);
      setWishlist((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (product) => {
      const id = String(product._id || product.id || product.slug);
      return wishlist.includes(id);
    },
    [wishlist]
  );

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        itemCount,
        subtotal,
        isDrawerOpen,
        setIsDrawerOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        toast,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

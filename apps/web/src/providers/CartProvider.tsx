import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { storage } from '@electron-marketplace/utils';
import type { CartData, CartItemData, AddToCartInput } from '@electron-marketplace/types';

interface CartContextType {
  cart: CartData | null;
  isLoading: boolean;
  itemCount: number;
  addItem: (input: AddToCartInput) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  toggleSaveForLater: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  clearCart: () => Promise<void>;
  syncCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function getInitialCart(): CartData | null {
  const stored = storage.get('cart');
  return stored ? (JSON.parse(stored) as CartData) : null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartData | null>(getInitialCart);
  const [isLoading, setIsLoading] = useState(false);

  const itemCount = cart?.items?.reduce((sum, item) => sum + (item.savedForLater ? 0 : item.quantity), 0) ?? 0;

  const persistCart = useCallback((newCart: CartData | null) => {
    setCart(newCart);
    if (newCart) {
      storage.set('cart', JSON.stringify(newCart));
    } else {
      storage.remove('cart');
    }
  }, []);

  const syncCart = useCallback(async () => {
    try {
      const { data } = await api.get<{ success: boolean; data: CartData }>('/cart');
      persistCart(data.data);
    } catch {
      // offline - keep local
    }
  }, [persistCart]);

  useEffect(() => {
    const token = storage.get('accessToken');
    if (token) {
      syncCart();
    }
  }, [syncCart]);

  const addItem = useCallback(async (input: AddToCartInput) => {
    setIsLoading(true);
    try {
      const { data } = await api.post<{ success: boolean; data: CartData }>('/cart/items', input);
      persistCart(data.data);
    } catch {
      throw new Error('Failed to add item');
    } finally {
      setIsLoading(false);
    }
  }, [persistCart]);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    try {
      const { data } = await api.patch<{ success: boolean; data: CartData }>(`/cart/items/${itemId}`, { quantity });
      persistCart(data.data);
    } catch {
      throw new Error('Failed to update quantity');
    }
  }, [persistCart]);

  const removeItem = useCallback(async (itemId: string) => {
    try {
      const { data } = await api.delete<{ success: boolean; data: CartData }>(`/cart/items/${itemId}`);
      persistCart(data.data);
    } catch {
      throw new Error('Failed to remove item');
    }
  }, [persistCart]);

  const toggleSaveForLater = useCallback(async (itemId: string) => {
    try {
      const { data } = await api.patch<{ success: boolean; data: CartData }>(`/cart/items/${itemId}/save`);
      persistCart(data.data);
    } catch {
      throw new Error('Failed to toggle save for later');
    }
  }, [persistCart]);

  const applyCoupon = useCallback(async (code: string) => {
    try {
      const { data } = await api.post<{ success: boolean; data: CartData }>('/cart/coupon', { code });
      persistCart(data.data);
    } catch {
      throw new Error('Invalid coupon');
    }
  }, [persistCart]);

  const removeCoupon = useCallback(async () => {
    try {
      const { data } = await api.delete<{ success: boolean; data: CartData }>('/cart/coupon');
      persistCart(data.data);
    } catch {
      // ignore
    }
  }, [persistCart]);

  const clearCart = useCallback(async () => {
    try {
      await api.delete('/cart');
    } catch {
      // ignore
    }
    persistCart(null);
  }, [persistCart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        itemCount,
        addItem,
        updateQuantity,
        removeItem,
        toggleSaveForLater,
        applyCoupon,
        removeCoupon,
        clearCart,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCartContext must be used within CartProvider');
  return ctx;
}

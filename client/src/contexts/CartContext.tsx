import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CartContext } from './cartContextDef';
import type { GuestCartItem } from './cartContextDef';

const CART_KEY = 'mcw_guest_cart';
const WISHLIST_KEY = 'mcw_guest_wishlist';

function readGuestCart(): GuestCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is GuestCartItem =>
        typeof i?.productId === 'string' && typeof i?.quantity === 'number' && i.quantity > 0,
    );
  } catch {
    return [];
  }
}

function readWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Guest cart & wishlist state storing only product IDs and quantities in localStorage
 * (never prices — server validates all stock and prices).
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<GuestCartItem[]>(() => readGuestCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readWishlist());

  const persistCart = useCallback((next: GuestCartItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const addItem = useCallback(
    (productId: string, quantity = 1) => {
      const qty = Math.max(1, Math.floor(quantity));
      const existing = items.find((i) => i.productId === productId);
      const next = existing
        ? items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + qty) } : i,
          )
        : [...items, { productId, quantity: qty }];
      persistCart(next);
    },
    [items, persistCart],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        persistCart(items.filter((i) => i.productId !== productId));
        return;
      }
      persistCart(
        items.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.min(99, Math.floor(quantity)) } : i,
        ),
      );
    },
    [items, persistCart],
  );

  const removeItem = useCallback(
    (productId: string) => {
      persistCart(items.filter((i) => i.productId !== productId));
    },
    [items, persistCart],
  );

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const totalCount = useMemo(() => items.reduce((acc, item) => acc + item.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlistIds,
        totalCount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

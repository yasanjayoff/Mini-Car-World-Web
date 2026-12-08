import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  addServerCartItemApi,
  addWishlistApi,
  fetchServerCartApi,
  fetchWishlistApi,
  mergeGuestCartApi,
  removeServerCartItemApi,
  removeWishlistApi,
  updateServerCartItemApi,
} from '@/services/commerceApi';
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
 * Unified Cart & Wishlist provider:
 * - Guests persist product IDs and quantities in localStorage.
 * - On login/registration, guest cart automatically merges into MongoDB server cart.
 * - Logged-in actions sync directly with the server cart & wishlist.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<GuestCartItem[]>(() => readGuestCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readWishlist());

  const persistGuestCart = useCallback((next: GuestCartItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) return undefined;

    (async () => {
      try {
        const guest = readGuestCart();
        const serverView =
          guest.length > 0 ? await mergeGuestCartApi(guest) : await fetchServerCartApi();

        if (!active) return;
        setItems(serverView.items.map((l) => ({ productId: l.productId, quantity: l.quantity })));
        if (guest.length > 0) {
          try {
            window.localStorage.removeItem(CART_KEY);
          } catch {
            // ignore
          }
        }

        const wishlist = await fetchWishlistApi();
        if (active) {
          setWishlistIds(wishlist.map((p) => p._id));
        }
      } catch {
        // ignore transient network failure on sync
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const addItem = useCallback(
    (productId: string, quantity = 1) => {
      const qty = Math.max(1, Math.floor(quantity));
      if (user) {
        void addServerCartItemApi(productId, qty).then((view) => {
          setItems(view.items.map((l) => ({ productId: l.productId, quantity: l.quantity })));
        });
        return;
      }

      const existing = items.find((i) => i.productId === productId);
      const next = existing
        ? items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + qty) } : i,
          )
        : [...items, { productId, quantity: qty }];
      persistGuestCart(next);
    },
    [items, persistGuestCart, user],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (user) {
        void updateServerCartItemApi(productId, Math.max(0, Math.floor(quantity))).then((view) => {
          setItems(view.items.map((l) => ({ productId: l.productId, quantity: l.quantity })));
        });
        return;
      }

      if (quantity <= 0) {
        persistGuestCart(items.filter((i) => i.productId !== productId));
        return;
      }
      persistGuestCart(
        items.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.min(99, Math.floor(quantity)) } : i,
        ),
      );
    },
    [items, persistGuestCart, user],
  );

  const removeItem = useCallback(
    (productId: string) => {
      if (user) {
        void removeServerCartItemApi(productId).then((view) => {
          setItems(view.items.map((l) => ({ productId: l.productId, quantity: l.quantity })));
        });
        return;
      }
      persistGuestCart(items.filter((i) => i.productId !== productId));
    },
    [items, persistGuestCart, user],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      window.localStorage.removeItem(CART_KEY);
    } catch {
      // ignore
    }
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      if (user) {
        const exists = wishlistIds.includes(productId);
        const op = exists ? removeWishlistApi(productId) : addWishlistApi(productId);
        void op.then((list) => setWishlistIds(list.map((p) => p._id)));
        return;
      }

      setWishlistIds((prev) => {
        const next = prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        try {
          window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [user, wishlistIds],
  );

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

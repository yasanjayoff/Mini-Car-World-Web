import { createContext } from 'react';

export interface GuestCartItem {
  productId: string;
  quantity: number;
}

export interface CartContextValue {
  items: GuestCartItem[];
  wishlistIds: string[];
  totalCount: number;
  addItem: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

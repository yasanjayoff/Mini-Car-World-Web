import { useContext } from 'react';
import { CartContext } from '@/contexts/cartContextDef';
import type { CartContextValue } from '@/contexts/cartContextDef';

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

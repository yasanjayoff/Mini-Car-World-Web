import { useCallback, useState } from 'react';
import type { ProductCardItem } from '@/types/ui';

const STORAGE_KEY = 'mcw_recently_viewed';
const MAX_ITEMS = 6;

function readStorage(): ProductCardItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<ProductCardItem[]>(() => readStorage());

  const recordView = useCallback((product: ProductCardItem) => {
    setItems((prev) => {
      const next = [product, ...prev.filter((p) => p.id !== product.id)].slice(0, MAX_ITEMS);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  return { items, recordView };
}

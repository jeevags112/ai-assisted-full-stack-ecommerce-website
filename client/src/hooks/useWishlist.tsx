import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Product } from '../types';

interface WishlistContextValue {
  products: Product[];
  isSaved: (productId: string) => boolean;
  toggle: (product: Product) => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);
const storageKey = 'northstar-wishlist';

function isProduct(value: unknown): value is Product {
  return typeof value === 'object' && value !== null && '_id' in value && typeof value._id === 'string';
}

function getInitialWishlist(): Product[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isProduct) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(getInitialWishlist);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(products));
  }, [products]);

  const value = useMemo<WishlistContextValue>(() => ({
    products,
    isSaved: (productId) => products.some((product) => product._id === productId),
    toggle: (product) => setProducts((current) =>
      current.some((saved) => saved._id === product._id)
        ? current.filter((saved) => saved._id !== product._id)
        : [...current, product],
    ),
  }), [products]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider.');
  return context;
}

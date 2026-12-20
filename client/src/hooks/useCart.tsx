import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  notice: string | null;
  drawerOpen: boolean;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setDrawerOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const storageKey = 'northstar-cart';
const maxOrderQuantity = 20;

function getInitialCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(getInitialCart);
  const [notice, setNotice] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (product: Product, quantity = 1) => {
      const allowedQuantity = Math.max(1, Math.min(quantity, product.stock, maxOrderQuantity));
      if (product.stock === 0) return;
      setItems((current) => {
        const currentItem = current.find((item) => item._id === product._id);
        if (currentItem) {
          return current.map((item) => item._id === product._id ? { ...item, stock: product.stock, quantity: Math.min(item.quantity + allowedQuantity, product.stock, maxOrderQuantity) } : item);
        }
        return [...current, { ...product, quantity: allowedQuantity }];
      });
      setNotice(`${product.name} added to your cart.`);
      setDrawerOpen(true);
    };
    const updateQuantity = (productId: string, quantity: number) => setItems((current) => current.map((item) => item._id === productId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock, maxOrderQuantity)) } : item));
    const removeItem = (productId: string) => setItems((current) => current.filter((item) => item._id !== productId));
    const clearCart = () => setItems([]);
    return {
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      notice,
      drawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      setDrawerOpen,
    };
  }, [items, notice, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider.');
  return context;
}

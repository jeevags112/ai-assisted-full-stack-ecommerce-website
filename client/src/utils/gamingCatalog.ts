import type { Product } from '../types';

export function isGamingCategory(category: string): boolean {
  return /^gaming\b/i.test(category) || /^rgb\b/i.test(category);
}

export function isGamingProduct(product: Product): boolean {
  return isGamingCategory(product.category);
}

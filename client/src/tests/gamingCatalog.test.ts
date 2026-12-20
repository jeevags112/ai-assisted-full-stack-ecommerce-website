import { describe, expect, it } from 'vitest';
import { isGamingCategory, isGamingProduct } from '../utils/gamingCatalog';
import type { Product } from '../types';

const product: Product = {
  _id: 'product-1',
  name: 'Test product',
  description: 'Test description',
  price: 100,
  image: 'https://example.test/image.jpg',
  category: 'Gaming Keyboards',
  stock: 5,
  createdAt: '',
  updatedAt: '',
};

describe('gaming catalog categories', () => {
  it('includes gaming and RGB categories while excluding legacy categories', () => {
    expect(isGamingProduct(product)).toBe(true);
    expect(isGamingCategory('RGB Lighting')).toBe(true);
    expect(isGamingCategory('Electronics')).toBe(false);
    expect(isGamingProduct({ ...product, category: 'Fashion' })).toBe(false);
  });
});

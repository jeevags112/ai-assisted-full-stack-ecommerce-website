import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartProvider, useCart } from '../hooks/useCart';
import type { Product } from '../types';

const product: Product = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test Headphones',
  description: 'A test product.',
  price: 1000,
  image: '/test.jpg',
  category: 'Electronics',
  stock: 5,
  createdAt: '',
  updatedAt: '',
};

function CartHarness() {
  const cart = useCart();
  return (
    <>
      <button onClick={() => cart.addItem(product, 2)}>Add</button>
      <button onClick={() => cart.addItem({ ...product, stock: 30 }, 25)}>Add many</button>
      <button onClick={() => cart.updateQuantity(product._id, 3)}>Increase</button>
      <button onClick={() => cart.removeItem(product._id)}>Remove</button>
      <output>{cart.itemCount}|{cart.subtotal}</output>
    </>
  );
}

describe('cart', () => {
  beforeEach(() => localStorage.clear());

  it('adds quantities and calculates totals', () => {
    render(<CartProvider><CartHarness /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('2|2000')).toBeInTheDocument();
  });

  it('updates quantity and removes items', () => {
    render(<CartProvider><CartHarness /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(screen.getByText('3|3000')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('0|0')).toBeInTheDocument();
  });

  it('caps cart quantities at the order API limit', () => {
    render(<CartProvider><CartHarness /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add many' }));
    expect(screen.getByText('20|20000')).toBeInTheDocument();
  });
});

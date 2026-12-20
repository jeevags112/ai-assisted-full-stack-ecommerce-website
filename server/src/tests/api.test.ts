import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  productFind: vi.fn(),
  productDistinct: vi.fn(),
  productFindById: vi.fn(),
}));

vi.mock('../models/Product.js', () => ({
  Product: {
    find: mocks.productFind,
    distinct: mocks.productDistinct,
    findById: mocks.productFindById,
  },
}));

import { app } from '../app.js';

describe('API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns a successful health response', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns products and applies a search filter safely', async () => {
    const lean = vi.fn().mockResolvedValue([{ _id: 'product-1', name: 'Arc Wireless Headphones', price: 3499 }]);
    const sort = vi.fn().mockReturnValue({ lean });
    mocks.productFind.mockReturnValue({ sort });
    mocks.productDistinct.mockResolvedValue(['Electronics']);

    const response = await request(app).get('/api/products?search=Arc&category=Electronics');

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(1);
    expect(mocks.productFind).toHaveBeenCalledWith(expect.objectContaining({
      category: 'Electronics',
      $or: expect.arrayContaining([expect.objectContaining({ category: expect.any(Object) })]),
    }));
  });

  it('rejects invalid product ids before querying MongoDB', async () => {
    const response = await request(app).get('/api/products/not-an-id');
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/invalid product id/i);
    expect(mocks.productFindById).not.toHaveBeenCalled();
  });

  it('rejects an empty order before product inventory is queried', async () => {
    const response = await request(app).post('/api/orders').send({
      customerName: 'Ada Lovelace', email: 'ada@example.test', phone: '+91 9876543210', deliveryAddress: '1 Computing Lane', city: 'Pune', state: 'Maharashtra', pinCode: '411001', items: [],
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed.');
  });

  it('rejects malformed contact information', async () => {
    const response = await request(app).post('/api/orders').send({
      customerName: 'A', email: 'not-an-email', phone: 'oops', deliveryAddress: 'x', city: '', state: '', pinCode: '!', items: [],
    });
    expect(response.status).toBe(400);
  });
});

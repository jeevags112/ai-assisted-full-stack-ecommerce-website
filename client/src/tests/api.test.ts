import { afterEach, describe, expect, it, vi } from 'vitest';
import { orderApi } from '../services/api';
import type { CheckoutInput } from '../types';

describe('order API errors', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the JSON content type when adding the idempotency key', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ order: {}, wasExisting: false }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const input: CheckoutInput = {
      customerName: 'Ada Lovelace',
      email: 'ada@example.test',
      phone: '+91 9876543210',
      deliveryAddress: '1 Computing Lane',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411001',
      items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
    };

    await orderApi.create(input, 'test-request-key');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/orders',
      expect.objectContaining({
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': 'test-request-key',
        },
      }),
    );
  });

  it('shows field-level server validation messages', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Validation failed.',
          details: { fieldErrors: { phone: ['Enter a valid phone number.'] } },
        }),
      }),
    );

    const input: CheckoutInput = {
      customerName: 'Ada Lovelace',
      email: 'ada@example.test',
      phone: 'invalid',
      deliveryAddress: '1 Computing Lane',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411001',
      items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
    };

    await expect(orderApi.create(input, 'test-request-key')).rejects.toThrow(
      'Please check your details. Phone number: Enter a valid phone number.',
    );
  });
});

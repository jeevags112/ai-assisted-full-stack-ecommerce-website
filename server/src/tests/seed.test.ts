import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  countDocuments: vi.fn(),
  updateOne: vi.fn(),
}));

vi.mock('../config/database.js', () => ({
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

vi.mock('../models/Product.js', () => ({
  Product: {
    countDocuments: mocks.countDocuments,
    updateOne: mocks.updateOne,
  },
}));

import { seedGamingProducts, seedProductsIfEmpty } from '../scripts/seed.js';

describe('gaming product seeding', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.countDocuments.mockResolvedValue(1);
    mocks.updateOne.mockResolvedValue({ upsertedCount: 0 });
  });

  it('uses insert-only upserts so matching existing products are not overwritten', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    try {
      await seedGamingProducts();

      expect(mocks.updateOne).toHaveBeenCalled();
      for (const [filter, update, options] of mocks.updateOne.mock.calls) {
        expect(filter).toHaveProperty('name');
        expect(update).toHaveProperty('$setOnInsert');
        expect(update).not.toHaveProperty('$set');
        expect(options).toEqual({ upsert: true });
      }
    } finally {
      log.mockRestore();
    }
  });

  it('keeps the startup seed gated to an empty product collection', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    try {
      await seedProductsIfEmpty();
      expect(mocks.countDocuments).toHaveBeenCalledOnce();
      expect(mocks.updateOne).not.toHaveBeenCalled();

      mocks.countDocuments.mockResolvedValue(0);
      await seedProductsIfEmpty();
      expect(mocks.updateOne).toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});

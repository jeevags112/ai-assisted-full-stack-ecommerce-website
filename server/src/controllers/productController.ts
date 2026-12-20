import type { RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import { AppError } from '../middleware/errors.js';
import { Product } from '../models/Product.js';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getProducts: RequestHandler = async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 80) : '';
  const filter: Record<string, unknown> = {};
  if (search) filter.$or = [
    { name: { $regex: escapeRegExp(search), $options: 'i' } },
    { description: { $regex: escapeRegExp(search), $options: 'i' } },
    { category: { $regex: escapeRegExp(search), $options: 'i' } },
  ];
  if (category && category !== 'All') filter.category = category;
  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  const categories = await Product.distinct('category');
  res.json({ products, categories: categories.sort() });
};

export const getProduct: RequestHandler = async (req, res) => {
  const productId = typeof req.params.id === 'string' ? req.params.id : '';
  if (!isValidObjectId(productId)) throw new AppError(400, 'Invalid product id.');
  const product = await Product.findById(productId).lean();
  if (!product) throw new AppError(404, 'Product not found.');
  res.json({ product });
};

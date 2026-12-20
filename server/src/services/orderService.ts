import { randomUUID } from 'node:crypto';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errors.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().regex(/^[0-9+()\-\s]{7,20}$/, 'Enter a valid phone number.'),
  deliveryAddress: z.string().trim().min(8).max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pinCode: z.string().trim().regex(/^[A-Za-z0-9 -]{4,12}$/, 'Enter a valid PIN or postal code.'),
  items: z
    .array(z.object({ productId: z.string().refine(isValidObjectId, 'Invalid product id.'), quantity: z.number().int().min(1).max(20) }))
    .min(1, 'Your cart is empty.')
    .max(25)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, 'Cart contains a duplicate product.'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

function nextOrderId(): string {
  return `ORD-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function publicOrder(order: Record<string, unknown>): Record<string, unknown> {
  const { requestKey: _requestKey, ...safeOrder } = order;
  return safeOrder;
}

export async function createOrder(input: CreateOrderInput, requestKey?: string): Promise<{ order: Record<string, unknown>; wasExisting: boolean }> {
  const cleanKey = requestKey?.trim().slice(0, 100);
  if (cleanKey) {
    const existing = await Order.findOne({ requestKey: cleanKey }).lean();
    if (existing) return { order: publicOrder(existing), wasExisting: true };
  }

  const requestedIds = input.items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: requestedIds } }).lean();
  if (products.length !== requestedIds.length) throw new AppError(404, 'One or more products are no longer available.');

  const productById = new Map(products.map((product) => [String(product._id), product]));
  const insufficient = input.items.find((item) => (productById.get(item.productId)?.stock ?? 0) < item.quantity);
  if (insufficient) throw new AppError(409, 'One of the selected products is out of stock or has insufficient quantity.');

  const reserved: Array<{ productId: string; quantity: number }> = [];
  try {
    for (const item of input.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true },
      ).lean();
      if (!updated) throw new AppError(409, 'A product stock level changed. Please update your cart and try again.');
      reserved.push({ productId: item.productId, quantity: item.quantity });
    }

    const lineItems = input.items.map((item) => {
      const product = productById.get(item.productId)!;
      return { product: product._id, name: product.name, image: product.image, price: product.price, quantity: item.quantity };
    });
    const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const created = await Order.create({
      ...input,
      products: lineItems,
      subtotal,
      totalAmount: subtotal,
      orderId: nextOrderId(),
      ...(cleanKey ? { requestKey: cleanKey } : {}),
    });
    return { order: publicOrder(created.toObject() as Record<string, unknown>), wasExisting: false };
  } catch (error) {
    await Promise.all(reserved.map(({ productId, quantity }) => Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })));
    if ((error as { code?: number })?.code === 11000 && cleanKey) {
      const existing = await Order.findOne({ requestKey: cleanKey }).lean();
      if (existing) return { order: publicOrder(existing), wasExisting: true };
    }
    throw error;
  }
}

export async function findOrder(orderId: string): Promise<Record<string, unknown>> {
  const order = await Order.findOne({ orderId }).lean();
  if (!order) throw new AppError(404, 'Order not found.');
  return publicOrder(order);
}

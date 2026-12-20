import type { RequestHandler } from 'express';
import { createOrderSchema, createOrder, findOrder } from '../services/orderService.js';

export const postOrder: RequestHandler = async (req, res) => {
  const payload = createOrderSchema.parse(req.body);
  const requestKey = typeof req.headers['idempotency-key'] === 'string' ? req.headers['idempotency-key'] : undefined;
  const result = await createOrder(payload, requestKey);
  res.status(result.wasExisting ? 200 : 201).json({ order: result.order, wasExisting: result.wasExisting });
};

export const getOrder: RequestHandler = async (req, res) => {
  const orderId = typeof req.params.id === 'string' ? req.params.id : '';
  const order = await findOrder(orderId);
  res.json({ order });
};

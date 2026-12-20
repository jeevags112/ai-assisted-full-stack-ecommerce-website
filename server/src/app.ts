import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { orderRouter } from './routes/orders.js';
import { productRouter } from './routes/products.js';

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: env.clientOrigin, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type', 'Idempotency-Key'] }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/products', productRouter);
app.use('/api/orders', orderRouter);
app.use(notFound);
app.use(errorHandler);

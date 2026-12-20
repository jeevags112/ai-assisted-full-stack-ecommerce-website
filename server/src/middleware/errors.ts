import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(public statusCode: number, message: string, public details?: unknown) {
    super(message);
  }
}

export const asyncHandler = (handler: RequestHandler): RequestHandler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} was not found.`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({ error: 'Validation failed.', details: error.flatten() });
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier.' });
  }

  if (error?.code === 11000) {
    return res.status(409).json({ error: 'A duplicate resource was submitted.' });
  }

  const status = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError ? error.message : 'Something went wrong. Please try again.';
  if (status >= 500) console.error(error);
  return res.status(status).json({ error: message, ...(error instanceof AppError && error.details ? { details: error.details } : {}) });
};

import { Router } from 'express';
import { getProduct, getProducts } from '../controllers/productController.js';
import { asyncHandler } from '../middleware/errors.js';

export const productRouter = Router();
productRouter.get('/', asyncHandler(getProducts));
productRouter.get('/:id', asyncHandler(getProduct));

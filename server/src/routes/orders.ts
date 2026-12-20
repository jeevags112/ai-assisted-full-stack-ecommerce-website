import { Router } from 'express';
import { getOrder, postOrder } from '../controllers/orderController.js';
import { asyncHandler } from '../middleware/errors.js';

export const orderRouter = Router();
orderRouter.post('/', asyncHandler(postOrder));
orderRouter.get('/:id', asyncHandler(getOrder));

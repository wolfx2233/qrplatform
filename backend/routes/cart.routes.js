import express from 'express';
import {
  addToCart,
  updateCartItem,
  removeCartItem,
  getCart
} from '../controllers/cart.controller.js';

import { verifySession } from '../middleware/session.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.enforce.middleware.js';

const router = express.Router();

// Active session required
router.post('/items', verifySession, requireActiveSubscription, addToCart);
router.patch('/items/:id', verifySession, updateCartItem);
router.delete('/items/:id', verifySession, removeCartItem);
router.get('/', verifySession, getCart);

export default router;

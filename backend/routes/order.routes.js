import express from 'express';
import {
    createOrder,
    getSessionOrders,
    getRestaurantOrders,
    updateOrderStatus,
    seedMockOrders
} from '../controllers/order.controller.js';

import { verifyToken } from '../middleware/auth.middleware.js';
import { verifySession } from '../middleware/session.middleware.js';
import { checkSubscription } from '../middleware/subscription.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.enforce.middleware.js'
const router = express.Router();

// Place an order (customer)
router.post(
    '/',
    verifySession,
    requireActiveSubscription,
    createOrder
);

// Get all orders for the current session (customer)
router.get(
    '/my-orders',
    verifySession,
    getSessionOrders
);


// Get all orders for the restaurant (admin)
router.get(
    '/restaurant',
    verifyToken,
    checkSubscription,
    getRestaurantOrders
);

router.post('/seed-mock', verifyToken, seedMockOrders);

router.patch('/:id/status', verifyToken, checkSubscription, updateOrderStatus);

export default router;

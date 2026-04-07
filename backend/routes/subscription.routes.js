import express from 'express';
import {
  createSubscription,
  cancelSubscription,
  getMySubscriptions,
} from '../controllers/subscription.controller.js';
import { verifyToken, isAdmin } from '../middleware/auth.middleware.js'; 

const router = express.Router();

router.get('/', verifyToken, getMySubscriptions);

router.post('/', verifyToken, isAdmin, createSubscription);
router.patch('/:id/cancel', verifyToken, isAdmin, cancelSubscription);

export default router;
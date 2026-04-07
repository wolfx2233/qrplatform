import express from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller.js';
import { verifyToken, isRestaurantOwner } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/stats',
    verifyToken,
    isRestaurantOwner,
    getDashboardStats
);

export default router;

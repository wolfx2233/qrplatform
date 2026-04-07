import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
    generateQRToken,
    rotateQRToken,
    getQRToken,
} from '../controllers/qrToken.controller.js';

import {
    verifyToken,
    isRestaurantOwner,
} from '../middleware/auth.middleware.js';

import { validateIdParam } from '../middleware/validation.middleware.js';

const router = Router();

// Rate limiter for all QR endpoints
const qrLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many QR requests. Please try again later.' }
});

router.use(qrLimiter);

router.patch('/:id/rotate', verifyToken, isRestaurantOwner, validateIdParam, rotateQRToken);
router.get('/:id', verifyToken, isRestaurantOwner, validateIdParam, getQRToken);

export default router;

import express from 'express';
import { getMasterStats, getSuperAdminDetails, getHotelDetails, deleteRestaurant, createAdmin } from '../controllers/superAdmin.controller.js';
import { verifyToken, isAdmin } from '../middleware/auth.middleware.js';
import { validateCreateAdmin } from '../middleware/validation.middleware.js';

const router = express.Router();

router.get('/stats', verifyToken, isAdmin, getMasterStats);
router.get('/hotels/:id', verifyToken, isAdmin, getHotelDetails);
router.delete('/hotels/:id', verifyToken, isAdmin, deleteRestaurant);
router.get('/me', verifyToken, isAdmin, getSuperAdminDetails);
router.post('/create-admin', verifyToken, isAdmin, validateCreateAdmin, createAdmin);

export default router;

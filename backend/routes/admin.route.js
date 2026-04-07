import express from 'express';
import { getCurrentAdmin } from '../controllers/admin.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// GET /admin/me
router.get('/me', verifyToken, getCurrentAdmin);

export default router;

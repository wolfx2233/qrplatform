import express from 'express';
import rateLimit from 'express-rate-limit';
import { signup, login, googleLogin, superAdminLogin, requestPasswordReset, resetPassword } from '../controllers/auth.controller.js';
import { validateLogin, validateGoogleLogin } from '../middleware/validation.middleware.js';

const router = express.Router();

// Rate limiter — applied only to login (brute-force protection)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' }
});

// Signup is disabled — returns 403 for all direct calls
router.post('/signup', signup);

router.post('/login', loginLimiter, validateLogin, login);
router.post('/superadmin/login', loginLimiter, validateLogin, superAdminLogin);
router.post('/google', validateGoogleLogin, googleLogin);

router.post('/reset-password-request', requestPasswordReset);
router.post('/reset-password', resetPassword);

export default router;

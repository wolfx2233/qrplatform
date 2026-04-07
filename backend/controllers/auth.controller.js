import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import models from '../models/index.js';
import { generateToken } from '../utils/jwt.js';
import { verifyGoogleToken } from '../utils/google.js';
import {
    successResponse,
    errorResponse,
    conflictResponse,
    unauthorizedResponse,
    forbiddenResponse
} from '../utils/response.js';

const { User, Restaurant, Subscription, sequelize } = models;

// Stub — wire nodemailer/SMTP later
const sendResetEmail = (email, url) => {
    console.log('Reset URL:', url);
};

// Signup — DISABLED: all accounts are created by Super Admin
export const signup = async (req, res) => {
    return forbiddenResponse(res, 'Self-registration is disabled. Contact your administrator.');
};

// Login...
export const login = async (req, res) => {
    console.log('Login request received for email:', req.body.email);
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            console.log('Login failed: Missing email or password');
            return errorResponse(res, 'Email and password are required', 'MISSING_CREDENTIALS', null, 400);
        }

        const user = await User.findOne({ where: { email: email.toLowerCase() } });
        console.log('User search result:', user ? `Found User ID ${user.id}` : 'User NOT FOUND');

        if (!user || !user.password) {
            console.log('Login failed: User not found or has no password (provider: ' + (user?.provider || 'N/A') + ')');
            return unauthorizedResponse(res, 'Invalid email or password');
        }

        const match = await bcrypt.compare(password, user.password);
        console.log('Bcrypt comparison result:', match);

        if (!match) {
            console.log('Login failed: Incorrect password');
            return unauthorizedResponse(res, 'Invalid email or password');
        }

        const token = generateToken(user);
        console.log('Token generated successfully for User ID:', user.id);

        const userResponse = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            provider: user.provider,
            created_at: user.created_at
        };

        return successResponse(res, 'Login successful', { token, user: userResponse });

    } catch (err) {
        console.error('CRITICAL LOGIN ERROR:', err);
        return errorResponse(res, 'An unexpected error occurred during login', 'LOGIN_ERROR');
    }
};

// Super Admin Specific Login
export const superAdminLogin = async (req, res) => {
    console.log('Super Admin Login request received for email:', req.body.email);
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return errorResponse(res, 'Email and password are required', 'MISSING_CREDENTIALS', null, 400);
        }

        const user = await User.findOne({ where: { email: email.toLowerCase(), role: 'SUPER_ADMIN' } });

        if (!user || !user.password) {
            console.log('Super Admin Login failed: User not found or not a Super Admin');
            return unauthorizedResponse(res, 'Invalid credentials or insufficient permissions');
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return unauthorizedResponse(res, 'Invalid email or password');
        }

        const token = generateToken(user);

        const userResponse = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            created_at: user.created_at
        };

        return successResponse(res, 'Super Admin login successful', { token, user: userResponse });

    } catch (err) {
        console.error('SUPER ADMIN LOGIN ERROR:', err);
        return errorResponse(res, 'An unexpected error occurred during super admin login', 'SUPER_ADMIN_LOGIN_ERROR');
    }
};

// Google login
export const googleLogin = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { token } = req.body;
        const payload = await verifyGoogleToken(token);

        let user = await User.findOne({
            where: { email: payload.email.toLowerCase() },
            transaction
        });

        let isNewUser = false;
        if (!user) {
            isNewUser = true;
            user = await User.create({
                name: payload.name,
                email: payload.email.toLowerCase(),
                provider: 'GOOGLE',
                provider_id: payload.sub,
                role: 'RESTAURANT_ADMIN',
            }, { transaction });

            // Auto-create restaurant for new Google users
            let restaurantName = `${user.name}'s Restaurant`;
            const nameExists = await Restaurant.findOne({ where: { name: restaurantName }, transaction });

            if (nameExists) {
                restaurantName = `${user.name}'s Venue - ${Math.floor(1000 + Math.random() * 9000)}`;
            }

            const restaurant = await Restaurant.create({
                name: restaurantName,
                owner_id: user.id,
                status: 'ACTIVE',
            }, { transaction });

            // Auto-create free subscription
            const startsAt = new Date();
            const endsAt = new Date();
            endsAt.setDate(startsAt.getDate() + 30);

            await Subscription.create({
                restaurant_id: restaurant.id,
                plan: 'FREE',
                status: 'ACTIVE',
                starts_at: startsAt,
                ends_at: endsAt
            }, { transaction });
        }

        await transaction.commit();

        const jwtToken = generateToken(user);

        const userResponse = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            provider: user.provider,
            created_at: user.created_at
        };

        return successResponse(res, isNewUser ? 'Google registration successful' : 'Google login successful', { token: jwtToken, user: userResponse });

    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error('Google auth error:', err);
        return unauthorizedResponse(res, 'Google authentication failed');
    }
};




// POST /auth/reset-password-request
export const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return errorResponse(res, 'Email is required', 'MISSING_EMAIL', null, 400);

        const user = await User.findOne({ where: { email: email.toLowerCase() } });
        // Always return success to avoid user enumeration
        if (!user) return successResponse(res, 'If that email exists, a reset link has been sent.');

        const resetToken = jwt.sign({ id: user.id, purpose: 'password_reset' }, process.env.JWT_SECRET, { expiresIn: '1h' });
        const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await user.update({ reset_token: tokenHash, reset_token_expires: expires });

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
        sendResetEmail(user.email, resetUrl);

        return successResponse(res, 'If that email exists, a reset link has been sent.');
    } catch (err) {
        console.error('PASSWORD RESET REQUEST ERROR:', err);
        return errorResponse(res, 'Failed to process reset request.', 'RESET_REQUEST_ERROR');
    }
};

// POST /auth/reset-password
export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) return errorResponse(res, 'Token and new password are required', 'MISSING_FIELDS', null, 400);
        if (newPassword.length < 6) return errorResponse(res, 'Password must be at least 6 characters', 'WEAK_PASSWORD', null, 400);

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return errorResponse(res, 'Invalid or expired reset token.', 'INVALID_TOKEN', null, 400);
        }

        if (decoded.purpose !== 'password_reset') {
            return errorResponse(res, 'Invalid token purpose.', 'INVALID_TOKEN', null, 400);
        }

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const user = await User.findOne({
            where: {
                id: decoded.id,
                reset_token: tokenHash,
            }
        });

        if (!user || !user.reset_token_expires || new Date(user.reset_token_expires) < new Date()) {
            return errorResponse(res, 'Reset token is invalid or has expired.', 'INVALID_TOKEN', null, 400);
        }

        const hashed = await bcrypt.hash(newPassword, 12);
        await user.update({ password: hashed, reset_token: null, reset_token_expires: null });

        return successResponse(res, 'Password updated successfully. You can now log in.');
    } catch (err) {
        console.error('RESET PASSWORD ERROR:', err);
        return errorResponse(res, 'Failed to reset password.', 'RESET_PASSWORD_ERROR');
    }
};

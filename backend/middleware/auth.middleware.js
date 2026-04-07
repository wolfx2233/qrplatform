import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { unauthorizedResponse, forbiddenResponse, errorResponse } from '../utils/response.js';
import models from '../models/index.js';

dotenv.config();

export const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return unauthorizedResponse(res, 'Access token required');
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return unauthorizedResponse(res, 'Malformed authorization header');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return unauthorizedResponse(res, 'Token has expired. Please log in again');
        }
        if (err.name === 'JsonWebTokenError') {
            return forbiddenResponse(res, 'Invalid token provided');
        }

        console.error('Token verification error:', err);
        return errorResponse(res, 'Token verification failed', 'TOKEN_VERIFICATION_ERROR');
    }
};

export const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'SUPER_ADMIN') {
        return forbiddenResponse(res, 'Super Admin privileges required');
    }
    next();
};

const { Restaurant } = models;

export const isRestaurantOwner = async (req, res, next) => {
    try {
        if (!req.user) {
            console.warn('isRestaurantOwner: No user context found in request');
            return forbiddenResponse(res, 'Authentication required');
        }

        const allowedRoles = ['RESTAURANT_ADMIN', 'SUPER_ADMIN'];
        if (!allowedRoles.includes(req.user.role)) {
            console.warn(`isRestaurantOwner: Access denied for role "${req.user.role}" (User ID: ${req.user.id})`);
            return forbiddenResponse(res, 'Restaurant Owner privileges required');
        }

        // Fetch restaurant associated with this owner
        // Note: For SUPER_ADMIN, we might not find a restaurant by owner_id if they don't own one personally,
        // but we still let them through for administrative purposes if they are acting on a specific resource.
        const restaurant = await Restaurant.findOne({
            where: { owner_id: req.user.id }
        });

        if (!restaurant) {
            console.log(`isRestaurantOwner: No restaurant profile found for user ${req.user.id} (${req.user.role})`);
            // Only block Restaurant Admins who don't have a profile yet
            if (req.user.role === 'RESTAURANT_ADMIN') {
                return forbiddenResponse(res, 'Restaurant profile not found. Please complete your setup in Settings.');
            }
            return next();
        }

        req.restaurant = restaurant;
        next();
    } catch (error) {
        console.error('isRestaurantOwner middleware error:', error);
        return errorResponse(res, 'Internal server error during authorization');
    }
};
import express from 'express';
import {
  createRestaurant,
  getRestaurants,
  enableRestaurants,
  disableRestaurants,
  getMyRestaurant,
  updateMyRestaurant,
  updateRestaurantByAdmin
} from '../controllers/restaurant.controller.js';
import { verifyToken, isAdmin, isRestaurantOwner } from '../middleware/auth.middleware.js';
import { 
  validateCreateRestaurant, 
  validateUpdateRestaurant, 
  validateIdParam,
  validatePagination 
} from '../middleware/validation.middleware.js';
import { logoUpload } from '../utils/multer.js';

const router = express.Router();

// Multer error handler wrapper
const withLogoUpload = (handler) => (req, res, next) => {
    logoUpload(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, message: err.message || 'File upload error.' });
        }
        handler(req, res, next);
    });
};

/**
 * RESTAURANT OWNER ROUTES
 * Context: Actions performed by the owner on their own restaurant
 */

// Get current owner's restaurant
router.get('/me',
  verifyToken,
  isRestaurantOwner,
  getMyRestaurant
);

// Update current owner's restaurant (supports multipart/form-data for logo upload)
router.patch('/me',
  verifyToken,
  isRestaurantOwner,
  withLogoUpload,
  updateMyRestaurant
);

/**
 * SUPER ADMIN ROUTES
 * Context: Management actions performed by the Super Admin across all restaurants
 */

// List all restaurants
router.get('/',
  verifyToken,
  isAdmin,
  validatePagination,
  getRestaurants
);

// Create a new restaurant
router.post('/',
  verifyToken,
  isAdmin,
  validateCreateRestaurant,
  createRestaurant
);

// Update any restaurant by ID (The route for the selected code)
router.patch('/:id',
  verifyToken,
  isAdmin,
  validateIdParam,
  validateUpdateRestaurant,
  updateRestaurantByAdmin
);

// Enable/Approve restaurant
router.patch('/:id/enable',
  verifyToken,
  isAdmin,
  validateIdParam,
  enableRestaurants
);

// Disable/Suspend restaurant
router.patch('/:id/disable',
  verifyToken,
  isAdmin,
  validateIdParam,
  disableRestaurants
);

export default router;
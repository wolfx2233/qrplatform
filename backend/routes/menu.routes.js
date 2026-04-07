import express from 'express';
import {
    createMenu,
    getMenus,
    getPublicMenu,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
} from '../controllers/menu.controller.js';

import { verifyToken, isRestaurantOwner } from '../middleware/auth.middleware.js';
import { checkSubscription } from '../middleware/subscription.middleware.js';

const router = express.Router();


router.post(
    '/',
    verifyToken,
    isRestaurantOwner,
    checkSubscription,
    createMenu
);

router.get(
    '/',
    verifyToken,
    isRestaurantOwner,
    checkSubscription,
    getMenus
);

router.post(
    '/menu-items',
    verifyToken,
    isRestaurantOwner,
    checkSubscription,
    createMenuItem
);

router.patch(
    '/menu-items/:id',
    verifyToken,
    isRestaurantOwner,
    checkSubscription,
    updateMenuItem
);

// Public Menu Route
router.get(
    '/public/menus/:restaurantId',
    getPublicMenu
);

router.delete(
    '/menu-items/:id',
    verifyToken,
    isRestaurantOwner,
    checkSubscription,
    deleteMenuItem
);

export default router;

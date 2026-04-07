import models from '../models/index.js';
import {
    successResponse,
    errorResponse,
    validationErrorResponse,
    notFoundResponse,
    conflictResponse
} from '../utils/response.js';

const { Cart, CartItem, MenuItem } = models;

// ─────────────────────────────────────────────
// INTERNAL HELPER
// ─────────────────────────────────────────────

/**
 * Finds or creates a cart for the given session.
 * Uses findOrCreate to eliminate the race condition where two simultaneous
 * requests could both see no cart and both try to create one.
 */
const getOrCreateCart = async (sessionId) => {
    const [cart] = await Cart.findOrCreate({
        where: { session_id: sessionId },
        defaults: { session_id: sessionId }
    });
    return cart;
};

// ─────────────────────────────────────────────
// CONTROLLERS
// ─────────────────────────────────────────────

/**
 * POST /cart/items
 * Adds a menu item to the cart, or increments quantity if already present.
 */
export const addToCart = async (req, res) => {
    try {
        const { menu_item_id, quantity } = req.body;

        // Validate presence
        if (!menu_item_id || quantity === undefined || quantity === null) {
            return validationErrorResponse(res, {
                fields: 'menu_item_id and quantity are required'
            });
        }

        // Validate quantity is a positive integer
        const parsedQty = Number(quantity);
        if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
            return validationErrorResponse(res, {
                quantity: 'Quantity must be a positive integer'
            });
        }

        // Fetch only what we need — no association join required here
        const menuItem = await MenuItem.findByPk(menu_item_id, {
            attributes: ['id', 'is_available']
        });

        if (!menuItem) {
            return notFoundResponse(res, 'Menu item');
        }

        if (!menuItem.is_available) {
            return conflictResponse(res, 'This item is currently unavailable');
        }

        const cart = await getOrCreateCart(req.session.id);

        // If item already in cart — increment, don't duplicate
        const existingItem = await CartItem.findOne({
            where: { cart_id: cart.id, menu_item_id }
        });

        if (existingItem) {
            existingItem.quantity += parsedQty;
            await existingItem.save();
            return successResponse(res, 'Cart item quantity updated', existingItem);
        }

        const cartItem = await CartItem.create({
            cart_id: cart.id,
            menu_item_id,
            quantity: parsedQty
        });

        return successResponse(res, 'Item added to cart', cartItem, 201);

    } catch (err) {
        console.error('[addToCart]', err);
        return errorResponse(res, 'Failed to add item to cart', 'ADD_TO_CART_ERROR');
    }
};

/**
 * PATCH /cart/items/:id
 * Sets the quantity of a specific cart item to an explicit value.
 * To remove, use DELETE instead of setting quantity to 0.
 */
export const updateCartItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        const parsedQty = Number(quantity);
        if (!quantity || !Number.isInteger(parsedQty) || parsedQty <= 0) {
            return validationErrorResponse(res, {
                quantity: 'Quantity must be a positive integer'
            });
        }

        const cart = await getOrCreateCart(req.session.id);

        const item = await CartItem.findOne({
            where: { id, cart_id: cart.id }
        });

        if (!item) {
            return notFoundResponse(res, 'Cart item');
        }

        item.quantity = parsedQty;
        await item.save();

        return successResponse(res, 'Cart item updated', item);

    } catch (err) {
        console.error('[updateCartItem]', err);
        return errorResponse(res, 'Failed to update cart item', 'UPDATE_CART_ITEM_ERROR');
    }
};

/**
 * DELETE /cart/items/:id
 * Removes a single item from the cart.
 */
export const removeCartItem = async (req, res) => {
    try {
        const { id } = req.params;

        const cart = await getOrCreateCart(req.session.id);

        const item = await CartItem.findOne({
            where: { id, cart_id: cart.id }
        });

        if (!item) {
            return notFoundResponse(res, 'Cart item');
        }

        await item.destroy();

        return successResponse(res, 'Item removed from cart');

    } catch (err) {
        console.error('[removeCartItem]', err);
        return errorResponse(res, 'Failed to remove cart item', 'REMOVE_CART_ITEM_ERROR');
    }
};

/**
 * GET /cart
 * Returns the full cart with all items and their menu item details.
 * Also computes a total so the frontend doesn't have to.
 */
export const getCart = async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.session.id);

        const fullCart = await Cart.findByPk(cart.id, {
            include: [{
                model: CartItem,
                as: 'items',
                include: [{
                    model: MenuItem,
                    as: 'menuItem',
                    attributes: [
                        'id', 'name', 'price', 'image',
                        'is_veg', 'is_available', 'is_spicy'
                    ]
                }]
            }]
        });

        // Compute cart total server-side — don't trust the frontend to do math
        const items = fullCart?.items ?? [];
        const total = items.reduce((sum, item) => {
            const price = Number(item.menuItem?.price ?? 0);
            return sum + price * item.quantity;
        }, 0);

        return successResponse(res, 'Cart retrieved successfully', {
            ...fullCart.toJSON(),
            total: Number(total.toFixed(2)),
            itemCount: items.length
        });

    } catch (err) {
        console.error('[getCart]', err);
        return errorResponse(res, 'Failed to retrieve cart', 'GET_CART_ERROR');
    }
};
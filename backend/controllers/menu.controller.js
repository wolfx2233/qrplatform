import models from '../models/index.js';
import {
    successResponse, errorResponse,
    validationErrorResponse, notFoundResponse, forbiddenResponse
} from '../utils/response.js';

const { Menu, MenuItem } = models;

const COMPULSORY_CATEGORIES = [
    'Starters', 'Main Course', 'Soups', 'Salads', 'Breads',
    'Rice & Biryani', 'Veg', 'Non Veg', 'Seafood',
    'Desserts', 'Beverages', 'Combos & Thalis', 'Snacks', 'Sides'
];

const ALLOWED_MENU_ITEM_UPDATE_FIELDS = [
    'name', 'price', 'description', 'image', 'images',
    'is_veg', 'is_popular', 'is_spicy', 'is_available'
];

// ─── Helpers ────────────────────────────────────────────────────────────────

const seedCompulsoryCategories = async (restaurantId) => {
    const existing = await Menu.findAll({
        where: { restaurant_id: restaurantId },
        attributes: ['name'],
        raw: true
    });
    const existingNames = new Set(existing.map(m => m.name.toLowerCase()));
    const toCreate = COMPULSORY_CATEGORIES
        .filter(name => !existingNames.has(name.toLowerCase()))
        .map(name => ({ name, restaurant_id: restaurantId }));
    if (toCreate.length > 0) {
        await Menu.bulkCreate(toCreate, { ignoreDuplicates: true });
    }
};

const verifyMenuOwnership = async (menuIds, restaurantId) => {
    const validMenus = await Menu.findAll({
        where: { id: menuIds, restaurant_id: restaurantId },
        attributes: ['id'],
        raw: true
    });
    return validMenus.length === menuIds.length ? validMenus : null;
};

async function fetchMenuData(restaurantId, res, skipSeeding = false) {
    if (!skipSeeding) await seedCompulsoryCategories(restaurantId);

    const [menus, allItems] = await Promise.all([
        Menu.findAll({
            where: { restaurant_id: restaurantId },
            attributes: ['id', 'name', 'is_active'],
            order: [['id', 'ASC']],
            raw: true
        }),
        MenuItem.findAll({
            include: [{
                model: Menu,
                as: 'categories',
                attributes: ['id', 'name'],
                through: { attributes: [] },
                where: { restaurant_id: restaurantId },
                required: true
            }],
            attributes: [
                'id', 'name', 'price', 'description',
                'image', 'images',
                'is_veg', 'is_popular', 'is_spicy', 'is_available', 'menu_id'
            ],
            order: [['id', 'DESC']]
        })
    ]);

    const formattedItems = allItems.map(item => {
        const plain = item.get({ plain: true });
        plain.categoryNames = plain.categories.map(c => c.name);
        return plain;
    });

    const itemsByMenuId = new Map();
    for (const item of formattedItems) {
        for (const cat of item.categories) {
            if (!itemsByMenuId.has(cat.id)) itemsByMenuId.set(cat.id, []);
            itemsByMenuId.get(cat.id).push(item);
        }
    }

    const menusWithItems = menus.map(menu => ({
        ...menu,
        directItems: itemsByMenuId.get(menu.id) ?? []
    }));

    return successResponse(res, 'Menus retrieved successfully', {
        menus: menusWithItems,
        allItems: formattedItems
    });
}

// ─── Controllers ────────────────────────────────────────────────────────────

export const createMenu = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name || name.trim().length < 2) {
            return validationErrorResponse(res, { name: 'Menu name must be at least 2 characters' });
        }
        const menu = await Menu.create({
            name: name.trim(),
            restaurant_id: req.restaurant.id
        });
        return successResponse(res, 'Menu created successfully', menu, 201);
    } catch (err) {
        console.error('[createMenu]', err);
        return errorResponse(res, 'Failed to create menu', 'CREATE_MENU_ERROR');
    }
};

export const getMenus = async (req, res) => {
    try {
        return await fetchMenuData(req.restaurant.id, res, false);
    } catch (err) {
        console.error('[getMenus]', err);
        return errorResponse(res, 'Failed to retrieve menus', 'GET_MENUS_ERROR');
    }
};

export const getPublicMenu = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        if (!restaurantId) {
            return validationErrorResponse(res, { restaurantId: 'Restaurant ID is required' });
        }
        return await fetchMenuData(restaurantId, res, true);
    } catch (err) {
        console.error('[getPublicMenu]', err);
        return errorResponse(res, 'Failed to retrieve public menu', 'GET_PUBLIC_MENU_ERROR');
    }
};

/**
 * POST /menu-items
 * Logic:
 * 1. Checks for 'custom_categories' (names) and creates them in Menu table if they don't exist.
 * 2. Merges existing menu_ids with newly created menu IDs.
 */
export const createMenuItem = async (req, res) => {
    try {
        const {
            name, price, menu_ids, custom_categories, description,
            image, images, is_veg, is_popular, is_spicy
        } = req.body;

        const restaurantId = req.restaurant.id;

        // 1. Validate Basic Inputs
        if (!name || name.trim().length < 1) return validationErrorResponse(res, { name: 'Item name is required' });
        if (isNaN(Number(price))) return validationErrorResponse(res, { price: 'Valid price is required' });

        // 2. Handle Dynamic Category Creation
        let finalMenuIds = Array.isArray(menu_ids) ? [...menu_ids] : [];

        if (Array.isArray(custom_categories) && custom_categories.length > 0) {
            for (const catName of custom_categories) {
                const trimmedName = catName.trim();
                if (trimmedName) {
                    const [menuEntry] = await Menu.findOrCreate({
                        where: { name: trimmedName, restaurant_id: restaurantId },
                        defaults: { is_active: true }
                    });
                    if (!finalMenuIds.includes(menuEntry.id)) {
                        finalMenuIds.push(menuEntry.id);
                    }
                }
            }
        }

        if (finalMenuIds.length === 0) {
            return validationErrorResponse(res, { menu_ids: 'At least one category is required' });
        }

        const validMenus = await verifyMenuOwnership(finalMenuIds, restaurantId);
        if (!validMenus) return forbiddenResponse(res, 'Invalid categories');

        // 3. Image Handling
        const primaryImage = (image && image.startsWith('https://')) ? image : null;
        const allImages = Array.isArray(images) ? images.filter(img => img.startsWith('https://')) : [];

        // 4. Create Record
        const item = await MenuItem.create({
            name: name.trim(),
            price: Number(price),
            description: description ?? null,
            image: primaryImage,
            images: allImages,
            is_veg: is_veg ?? true,
            is_popular: is_popular ?? false,
            is_spicy: is_spicy ?? false,
            is_available: true,
            menu_id: finalMenuIds[0] // Set first category as primary link
        });

        await item.setCategories(finalMenuIds);

        return successResponse(res, 'Menu item created successfully', item, 201);
    } catch (err) {
        console.error('[createMenuItem]', err);
        return errorResponse(res, 'Failed to create menu item', 'CREATE_MENU_ITEM_ERROR');
    }
};

/**
 * PATCH /menu-items/:id
 */
export const updateMenuItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { menu_ids, custom_categories } = req.body;
        const restaurantId = req.restaurant.id;

        const item = await MenuItem.findOne({
            where: { id },
            include: [{
                model: Menu,
                as: 'categories',
                where: { restaurant_id: restaurantId },
                required: true
            }]
        });

        if (!item) return notFoundResponse(res, 'Menu item not found or unauthorized');

        const safeUpdate = {};
        for (const field of ALLOWED_MENU_ITEM_UPDATE_FIELDS) {
            if (req.body[field] !== undefined) safeUpdate[field] = req.body[field];
        }

        // Handle Image syncing logic
        if (Array.isArray(req.body.images)) {
            safeUpdate.images = req.body.images.filter(img => img.startsWith('https://'));
            if (req.body.image === undefined && safeUpdate.images.length > 0) {
                safeUpdate.image = safeUpdate.images[0];
            }
        }

        // Handle Category Updates (including dynamic ones)
        let finalMenuIds = Array.isArray(menu_ids) ? [...menu_ids] : null;

        if (Array.isArray(custom_categories) && custom_categories.length > 0) {
            if (!finalMenuIds) finalMenuIds = [];
            for (const catName of custom_categories) {
                const [menuEntry] = await Menu.findOrCreate({
                    where: { name: catName.trim(), restaurant_id: restaurantId }
                });
                if (!finalMenuIds.includes(menuEntry.id)) finalMenuIds.push(menuEntry.id);
            }
        }

        if (finalMenuIds && finalMenuIds.length > 0) {
            const validMenus = await verifyMenuOwnership(finalMenuIds, restaurantId);
            if (validMenus) {
                await item.setCategories(finalMenuIds);
                safeUpdate.menu_id = finalMenuIds[0];
            }
        }

        await item.update(safeUpdate);

        const updatedItem = await MenuItem.findOne({
            where: { id },
            include: [{ model: Menu, as: 'categories', attributes: ['id', 'name'], through: { attributes: [] } }]
        });

        return successResponse(res, 'Menu item updated successfully', updatedItem);
    } catch (err) {
        console.error('[updateMenuItem]', err);
        return errorResponse(res, 'Failed to update menu item', 'UPDATE_MENU_ITEM_ERROR');
    }
};

export const deleteMenuItem = async (req, res) => {
    try {
        const { id } = req.params;
        const item = await MenuItem.findOne({
            where: { id },
            include: [{
                model: Menu,
                as: 'categories',
                where: { restaurant_id: req.restaurant.id },
                required: true
            }]
        });

        if (!item) return notFoundResponse(res, 'Menu item not found or unauthorized');

        await item.setCategories([]);
        await item.destroy();
        return successResponse(res, 'Menu item deleted successfully');
    } catch (err) {
        console.error('[deleteMenuItem]', err);
        return errorResponse(res, 'Failed to delete menu item', 'DELETE_MENU_ITEM_ERROR');
    }
};
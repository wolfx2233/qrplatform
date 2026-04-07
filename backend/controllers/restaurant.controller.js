import models from '../models/index.js';
import {
    successResponse,
    errorResponse,
    conflictResponse,
    notFoundResponse,
    forbiddenResponse
} from '../utils/response.js';
import { uploadImage, deleteImage } from '../utils/cloudinary.js';

const { Restaurant } = models;

export const createRestaurant = async (req, res) => {
    try {
        let { name, owner_id, address, logo } = req.body;
        name = name.trim();

        // Upload logo to Cloudinary if a base64 image was provided
        let logo_url = null;
        if (logo) {
            try {
                logo_url = await uploadImage(logo, 'restaurants');
            } catch (uploadErr) {
                console.warn('Logo upload failed during create, skipping:', uploadErr.message);
            }
        }

        const restaurant = await Restaurant.create({
            name,
            owner_id,
            address: address?.trim() || null,
            logo_url,
            status: 'ACTIVE',
        });

        return successResponse(res, 'Restaurant created successfully', restaurant, 201);

    } catch (error) {
        console.error('Create restaurant error:', error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return conflictResponse(res, 'A restaurant with this name already exists', { name });
        }
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return errorResponse(res, 'Invalid owner_id provided', 'INVALID_OWNER', null, 400);
        }
        return errorResponse(res, 'Failed to create restaurant', 'CREATE_RESTAURANT_ERROR');
    }
};

export const getRestaurants = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const { count, rows } = await Restaurant.findAndCountAll({
            limit,
            offset,
            order: [['created_at', 'DESC']],
        });

        return successResponse(res, 'Restaurants retrieved successfully', {
            restaurants: rows,
            pagination: {
                totalItems: count,
                totalPages: Math.ceil(count / limit),
                currentPage: page,
                itemsPerPage: limit
            }
        });

    } catch (err) {
        console.error('Get restaurants error:', err);
        return errorResponse(res, 'Failed to retrieve restaurants', 'GET_RESTAURANTS_ERROR');
    }
};

export const enableRestaurants = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByPk(req.params.id);
        if (!restaurant) return notFoundResponse(res, 'Restaurant');
        if (restaurant.status === 'ACTIVE') {
            return successResponse(res, 'Restaurant is already active', restaurant);
        }
        restaurant.status = 'ACTIVE';
        await restaurant.save();
        return successResponse(res, 'Restaurant enabled successfully', restaurant);
    } catch (err) {
        console.error('Enable restaurant error:', err);
        return errorResponse(res, 'Failed to enable restaurant', 'ENABLE_RESTAURANT_ERROR');
    }
};

export const disableRestaurants = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByPk(req.params.id);
        if (!restaurant) return notFoundResponse(res, 'Restaurant');
        if (restaurant.status === 'DISABLED') {
            return successResponse(res, 'Restaurant is already disabled', restaurant);
        }
        restaurant.status = 'DISABLED';
        await restaurant.save();
        return successResponse(res, 'Restaurant disabled successfully', restaurant);
    } catch (err) {
        console.error('Disable restaurant error:', err);
        return errorResponse(res, 'Failed to disable restaurant', 'DISABLE_RESTAURANT_ERROR');
    }
};

export const getMyRestaurant = async (req, res) => {
    try {
        if (!req.user?.id) {
            return forbiddenResponse(res, 'Invalid authentication context');
        }

        const restaurant = await Restaurant.findOne({
            where: { owner_id: req.user.id },
        });

        // ✅ Return 404 so the frontend correctly enters "isNew / Setup" mode
        if (!restaurant) {
            return notFoundResponse(res, 'Restaurant');
        }

        return successResponse(res, 'Restaurant retrieved successfully', restaurant);

    } catch (err) {
        console.error('Get my restaurant error:', err);
        return errorResponse(res, 'Failed to retrieve restaurant', 'GET_MY_RESTAURANT_ERROR');
    }
};

export const updateMyRestaurant = async (req, res) => {
    try {
        if (!req.user?.id) {
            return forbiddenResponse(res, 'Invalid authentication context');
        }

        // Support both multipart (req.file) and legacy base64 (req.body.logo)
        const name = req.body?.name;
        const address = req.body?.address;
        const logoFile = req.file; // multer sets this for multipart uploads
        const logoBase64 = req.body?.logo; // legacy base64 path

        let restaurant = await Restaurant.findOne({
            where: { owner_id: req.user.id },
        });

        // ── Upsert path: create if somehow missing ──
        if (!restaurant) {
            let logo_url = null;
            if (logoFile) {
                try {
                    const b64 = `data:${logoFile.mimetype};base64,${logoFile.buffer.toString('base64')}`;
                    logo_url = await uploadImage(b64, 'restaurants');
                } catch (e) {
                    console.warn('Logo upload failed during upsert:', e.message);
                }
            } else if (logoBase64) {
                try {
                    logo_url = await uploadImage(logoBase64, 'restaurants');
                } catch (e) {
                    console.warn('Logo upload failed during upsert:', e.message);
                }
            }
            restaurant = await Restaurant.create({
                name: name?.trim() || 'New Restaurant',
                address: address?.trim() || null,
                logo_url,
                owner_id: req.user.id,
                status: 'ACTIVE'
            });
            return successResponse(res, 'Restaurant created successfully', restaurant, 201);
        }

        // ── Update path ──
        let isUpdated = false;

        if (name && name.trim() !== '' && name.trim() !== restaurant.name) {
            restaurant.name = name.trim();
            isUpdated = true;
        }

        if (address !== undefined && address?.trim() !== restaurant.address) {
            restaurant.address = address?.trim() || null;
            isUpdated = true;
        }

        // Handle multipart file upload (preferred)
        if (logoFile) {
            try {
                if (restaurant.logo_url) {
                    deleteImage(restaurant.logo_url).catch(e =>
                        console.warn('Could not delete old logo from Cloudinary:', e.message)
                    );
                }
                const b64 = `data:${logoFile.mimetype};base64,${logoFile.buffer.toString('base64')}`;
                restaurant.logo_url = await uploadImage(b64, 'restaurants');
                isUpdated = true;
            } catch (uploadErr) {
                console.error('Logo upload failed:', uploadErr.message);
                return errorResponse(res, 'Logo upload failed. Please try again.', 'LOGO_UPLOAD_ERROR', null, 500);
            }
        } else if (logoBase64 && logoBase64.startsWith('data:image')) {
            // Legacy base64 path
            try {
                if (restaurant.logo_url) {
                    deleteImage(restaurant.logo_url).catch(e =>
                        console.warn('Could not delete old logo from Cloudinary:', e.message)
                    );
                }
                restaurant.logo_url = await uploadImage(logoBase64, 'restaurants');
                isUpdated = true;
            } catch (uploadErr) {
                console.error('Logo upload failed:', uploadErr.message);
                return errorResponse(res, 'Logo upload failed. Please try again.', 'LOGO_UPLOAD_ERROR', null, 500);
            }
        }

        if (isUpdated) {
            await restaurant.save();
        }

        return successResponse(res, 'Restaurant updated successfully', restaurant);

    } catch (err) {
        console.error('Update restaurant error:', err);
        if (err.name === 'SequelizeUniqueConstraintError') {
            return conflictResponse(res, 'Restaurant name already taken', { name: req.body.name });
        }
        return errorResponse(res, 'Failed to update restaurant', 'UPDATE_RESTAURANT_ERROR');
    }
};

export const updateRestaurantByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, logo } = req.body;

        const restaurant = await Restaurant.findByPk(id);
        if (!restaurant) return notFoundResponse(res, 'Restaurant');

        let isUpdated = false;

        if (name && name.trim() !== '' && name.trim() !== restaurant.name) {
            restaurant.name = name.trim();
            isUpdated = true;
        }

        if (address !== undefined && address?.trim() !== restaurant.address) {
            restaurant.address = address?.trim() || null;
            isUpdated = true;
        }

        if (logo && logo.startsWith('data:image')) {
            try {
                if (restaurant.logo_url) {
                    deleteImage(restaurant.logo_url).catch(e => 
                        console.warn('Could not delete old logo:', e.message)
                    );
                }
                restaurant.logo_url = await uploadImage(logo, 'restaurants');
                isUpdated = true;
            } catch (uploadErr) {
                console.error('Logo upload failed:', uploadErr.message);
                return errorResponse(res, 'Logo upload failed', 'LOGO_UPLOAD_ERROR', null, 500);
            }
        }

        if (isUpdated) {
            await restaurant.save();
        }

        return successResponse(res, 'Restaurant updated successfully by admin', restaurant);
    } catch (err) {
        console.error('Admin update restaurant error:', err);
        if (err.name === 'SequelizeUniqueConstraintError') {
            return conflictResponse(res, 'Restaurant name already taken', { name: req.body.name });
        }
        return errorResponse(res, 'Failed to update restaurant', 'UPDATE_RESTAURANT_ERROR');
    }
};

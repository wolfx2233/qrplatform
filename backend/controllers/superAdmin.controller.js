import bcrypt from 'bcryptjs';
import models from '../models/index.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { Op } from 'sequelize';

const {
    Restaurant,
    User,
    MenuItem,
    RestaurantTable,
    Order,
    Session,
    Subscription,
    Menu,
    sequelize
} = models;

/**
 * Helper: Safe Query Wrapper
 */
const safeQuery = async (query, fallback) => {
    try {
        return await query;
    } catch (err) {
        console.error('[SUPERADMIN QUERY FAILED]', err.message);
        return fallback;
    }
};

/**
 * GET Master Stats (All Restaurants)
 */
export const getMasterStats = async (req, res) => {
    try {

        const restaurants = await Restaurant.findAll({
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'name', 'email']
                }
            ],
            attributes: {
                include: [

                    [
                        sequelize.literal(`(
                            SELECT COUNT(*)::integer
                            FROM "restaurant_tables" rt
                            WHERE rt."restaurant_id" = "Restaurant"."id"
                        )`),
                        'totalTables'
                    ],

                    [
                        sequelize.literal(`(
                            SELECT COUNT(*)::integer
                            FROM "menu_items" mi
                            INNER JOIN "menus" m ON mi."menu_id" = m."id"
                            WHERE m."restaurant_id" = "Restaurant"."id"
                        )`),
                        'totalDishes'
                    ],

                    [
                        sequelize.literal(`(
                            SELECT COALESCE(SUM(o."total_amount"),0)::float
                            FROM "orders" o
                            INNER JOIN "sessions" s ON o."session_id" = s."id"
                            WHERE s."restaurant_id" = "Restaurant"."id"
                        )`),
                        'totalRevenue'
                    ],

                    [
                        sequelize.literal(`(
                            SELECT COUNT(*)::integer
                            FROM "orders" o
                            INNER JOIN "sessions" s ON o."session_id" = s."id"
                            WHERE s."restaurant_id" = "Restaurant"."id"
                        )`),
                        'totalOrders'
                    ],

                    [
                        sequelize.literal(`(
                            SELECT COUNT(*)::integer
                            FROM "subscriptions" sub
                            WHERE sub."restaurant_id" = "Restaurant"."id"
                              AND sub."status" = 'ACTIVE'
                              AND (sub."ends_at" IS NULL OR sub."ends_at" > NOW())
                        )`),
                        'activeSubCount'
                    ]
                ]
            },
            order: [['created_at', 'DESC']]
        });

        return successResponse(
            res,
            'Master stats retrieved successfully',
            restaurants
        );

    } catch (err) {

        console.error('[SUPERADMIN] Master stats error:', err);

        return errorResponse(
            res,
            'Failed to retrieve master stats',
            'GET_MASTER_STATS_ERROR'
        );
    }
};


/**
 * GET Single Restaurant Details
 */
export const getHotelDetails = async (req, res) => {

    try {

        const { id } = req.params;

        const restaurant = await Restaurant.findByPk(id, {
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: Subscription,
                    as: 'subscriptions',
                    limit: 5,
                    order: [['created_at', 'DESC']]
                }
            ]
        });

        if (!restaurant) {
            return errorResponse(
                res,
                'Restaurant not found',
                'NOT_FOUND',
                null,
                404
            );
        }

        // Run heavy queries in parallel
        const [orderStats, tables, menus] = await Promise.all([

            safeQuery(
                Order.findOne({
                    attributes: [
                        [sequelize.fn('COUNT', sequelize.col('Order.id')), 'totalOrders'],
                        [sequelize.fn('SUM', sequelize.col('total_amount')), 'totalRevenue']
                    ],
                    include: [{
                        model: Session,
                        as: 'session',
                        attributes: [],
                        required: true,
                        where: { restaurant_id: id }
                    }],
                    raw: true
                }),
                { totalOrders: 0, totalRevenue: 0 }
            ),

            safeQuery(
                RestaurantTable.findAll({
                    where: { restaurant_id: id },
                    attributes: ['id', 'table_number', 'created_at'],
                    raw: true
                }),
                []
            ),

            safeQuery(
                Menu.findAll({
                    where: { restaurant_id: id },
                    attributes: ['id'],
                    raw: true
                }),
                []
            )

        ]);

        const menuIds = menus.map(m => m.id);

        const dishes = menuIds.length > 0
            ? await safeQuery(
                MenuItem.findAll({
                    where: { menu_id: { [Op.in]: menuIds } },
                    attributes: ['id', 'name', 'price', 'created_at'],
                    raw: true
                }),
                []
            )
            : [];

        const responseData = {
            ...restaurant.toJSON(),

            stats: {
                totalOrders: Number(orderStats?.totalOrders ?? 0),
                totalRevenue: Number(orderStats?.totalRevenue ?? 0),
                totalTables: tables.length,
                totalDishes: dishes.length
            },

            tables,
            dishes
        };

        return successResponse(
            res,
            'Hotel details retrieved successfully',
            responseData
        );

    } catch (err) {

        console.error('[SUPERADMIN] Get hotel details error:', err);

        return errorResponse(
            res,
            'Failed to retrieve hotel details',
            'GET_HOTEL_DETAILS_ERROR'
        );
    }
};


/**
 * DELETE Restaurant
 */
export const deleteRestaurant = async (req, res) => {

    try {

        const { id } = req.params;

        const restaurant = await Restaurant.findByPk(id);

        if (!restaurant) {
            return errorResponse(
                res,
                'Restaurant not found',
                'NOT_FOUND',
                null,
                404
            );
        }

        await restaurant.destroy();

        return successResponse(
            res,
            'Restaurant and all associated data deleted successfully'
        );

    } catch (err) {

        console.error('[SUPERADMIN] Delete restaurant error:', err);

        return errorResponse(
            res,
            'Failed to delete restaurant',
            'DELETE_RESTAURANT_ERROR'
        );
    }
};


/**
 * GET Super Admin Identity
 */
export const getSuperAdminDetails = async (req, res) => {

    try {

        const user = await User.findByPk(req.user.id, {
            attributes: ['id', 'name', 'email', 'role']
        });

        if (!user) {
            return errorResponse(
                res,
                'User not found',
                'AUTH_ERROR',
                null,
                404
            );
        }

        return successResponse(
            res,
            'Super Admin details retrieved',
            user
        );

    } catch (err) {

        console.error('[SUPERADMIN] Identity error:', err);

        return errorResponse(
            res,
            'Failed to retrieve super admin details'
        );
    }
};


/**
 * POST /superadmin/create-admin
 * Super Admin creates a restaurant admin account + restaurant. No subscription created.
 */
export const createAdmin = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { ownerName, ownerEmail, restaurantName, address } = req.body;

        // Check for existing user
        const exists = await User.findOne({ where: { email: ownerEmail.toLowerCase() }, transaction });
        if (exists) {
            await transaction.rollback();
            return errorResponse(res, 'A user with this email already exists.', 'CONFLICT_ERROR', null, 409);
        }

        // Check for existing restaurant name
        const nameExists = await Restaurant.findOne({ where: { name: restaurantName.trim() }, transaction });
        if (nameExists) {
            await transaction.rollback();
            return errorResponse(res, 'A restaurant with this name already exists.', 'CONFLICT_ERROR', null, 409);
        }

        // Generate password: sanitized(RestaurantName) + YYYYMMDDHHmmss
        const sanitized = restaurantName.trim().replace(/[^a-zA-Z0-9]/g, '');
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const timestamp =
            now.getFullYear().toString() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());
        const plainPassword = `${sanitized}${timestamp}`;

        const hashedPassword = await bcrypt.hash(plainPassword, 12);

        const user = await User.create({
            name: ownerName.trim(),
            email: ownerEmail.toLowerCase(),
            password: hashedPassword,
            role: 'RESTAURANT_ADMIN',
        }, { transaction });

        await Restaurant.create({
            name: restaurantName.trim(),
            address: address?.trim() || null,
            owner_id: user.id,
            status: 'PENDING',
        }, { transaction });

        await transaction.commit();

        return successResponse(res, 'Restaurant admin created successfully.', {
            user: { id: user.id, name: user.name, email: user.email },
            generatedPassword: plainPassword,
        }, 201);

    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error('[SUPERADMIN] Create admin error:', err);
        if (err.name === 'SequelizeUniqueConstraintError') {
            return errorResponse(res, 'Email or restaurant name already in use.', 'CONFLICT_ERROR', null, 409);
        }
        return errorResponse(res, 'Failed to create admin.', 'CREATE_ADMIN_ERROR');
    }
};

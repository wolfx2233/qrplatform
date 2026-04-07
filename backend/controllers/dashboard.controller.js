import models from '../models/index.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { Op } from 'sequelize';

const { Order, Session, MenuItem, Menu, RestaurantTable, sequelize } = models;

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────

const RECENT_LIMIT = 5;
const ACTIVITY_LIMIT = 10;

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

/**
 * Wraps a Sequelize query promise so a single failing sub-query
 * never crashes the entire dashboard. Logs the failure for tracing.
 *
 * @param {Promise} queryPromise
 * @param {*} fallback - value returned on failure
 * @param {string} label - for log tracing
 */
const safeQuery = async (queryPromise, fallback, label = 'UNKNOWN') => {
    try {
        return await queryPromise;
    } catch (err) {
        console.error(`[DASHBOARD][${label}] Query failed:`, err.message);
        return fallback;
    }
};

/**
 * Converts a timestamp to a human-readable relative string.
 * e.g. "Just now", "5m ago", "3h ago", "2d ago"
 */
const formatTime = (date) => {
    if (!date) return 'Unknown';
    const diffMs = Date.now() - new Date(date).getTime();
    const diffMin = Math.floor(diffMs / 60_000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
};

/**
 * Maps an order status pair → a human-readable label.
 * Centralised so it's consistent across recentOrders and activityFeed.
 */
const resolveOrderLabel = (status, paymentStatus) => {
    if (paymentStatus === 'PAID') return 'Order Paid';
    if (status === 'PREPARING') return 'Order Cooking';
    if (status === 'SERVED') return 'Order Served';
    if (status === 'PLACED') return 'New order placed';
    return 'Order updated';
};

// ─────────────────────────────────────────────
// CONTROLLER
// ─────────────────────────────────────────────

export const getDashboardStats = async (req, res) => {
    try {
        // ── 0. Auth Guard ────────────────────────────────────────────
        // Only trust req.restaurant.id — never fall back to req.user.id
        // which is a user PK, not a restaurant PK (silent data leak risk).
        const restaurantId = req.restaurant?.id;
        if (!restaurantId) {
            return errorResponse(res, 'Restaurant context missing', 'RESTAURANT_ID_MISSING');
        }

        // ── 1. Fire ALL 7 queries in parallel ───────────────────────
        // Previous code ran 3 heavy queries sequentially after the first
        // Promise.all. Total latency = sum of all query times.
        // Now total latency = slowest single query.
        const [
            tablesCount,
            tablesWithQrCount,
            menuItemsCount,
            orderStats,
            recentOrders,
            recentMenuItems,
            recentTables
        ] = await Promise.all([

            // Count of all tables
            safeQuery(
                RestaurantTable.count({
                    where: { restaurant_id: restaurantId }
                }),
                0, 'TABLES_COUNT'
            ),

            // Count of tables that have a QR code
            safeQuery(
                RestaurantTable.count({
                    where: {
                        restaurant_id: restaurantId,
                        qr_code: { [Op.ne]: null }
                    }
                }),
                0, 'TABLES_QR_COUNT'
            ),

            // Count of all active menu items for this restaurant
            safeQuery(
                MenuItem.count({
                    distinct: true,
                    col: 'id',
                    include: [{
                        model: Menu,
                        as: 'categories',
                        where: { restaurant_id: restaurantId },
                        required: true
                    }]
                }),
                0, 'MENU_ITEMS_COUNT'
            ),

            // Aggregate: total orders + total revenue
            // FIXED: Use findAll (not findOne) for aggregates — findOne
            // adds LIMIT 1 which can silently break GROUP BY aggregations.
            safeQuery(
                Order.findAll({
                    attributes: [
                        [sequelize.fn('COUNT', sequelize.col('Order.id')), 'totalOrders'],
                        [sequelize.fn('SUM', sequelize.col('Order.total_amount')), 'totalRevenue']
                    ],
                    include: [{
                        model: Session,
                        as: 'session',
                        attributes: [],
                        required: true,
                        where: { restaurant_id: restaurantId }
                    }],
                    raw: true
                }).then(rows => rows[0] ?? { totalOrders: 0, totalRevenue: 0 }),
                { totalOrders: 0, totalRevenue: 0 },
                'ORDER_STATS'
            ),

            // Recent orders — FIXED: Session must expose its attributes so
            // the nested table association is accessible on the instance.
            safeQuery(
                Order.findAll({
                    attributes: ['id', 'status', 'payment_status', 'total_amount', 'created_at'],
                    include: [{
                        model: Session,
                        as: 'session',
                        attributes: ['id'],   // must be non-empty for nested include to hydrate
                        required: true,
                        where: { restaurant_id: restaurantId },
                        include: [{
                            model: RestaurantTable,
                            as: 'table',
                            attributes: ['table_number'],
                            required: false    // LEFT JOIN — show order even if table was deleted
                        }]
                    }],
                    order: [['created_at', 'DESC']],
                    limit: RECENT_LIMIT
                }),
                [], 'RECENT_ORDERS'
            ),

            // Recent menu items
            safeQuery(
                MenuItem.findAll({
                    attributes: ['id', 'name', 'price', 'image', 'is_veg', 'is_spicy', 'is_popular', 'created_at'],
                    include: [{
                        model: Menu,
                        as: 'categories',
                        attributes: ['name'],
                        where: { restaurant_id: restaurantId },
                        required: true,
                        through: { attributes: [] }
                    }],
                    order: [['created_at', 'DESC']],
                    limit: RECENT_LIMIT
                }),
                [], 'RECENT_MENU_ITEMS'
            ),

            // Recent tables
            safeQuery(
                RestaurantTable.findAll({
                    attributes: ['id', 'table_number', 'created_at'],
                    where: { restaurant_id: restaurantId },
                    order: [['created_at', 'DESC']],
                    limit: RECENT_LIMIT
                }),
                [], 'RECENT_TABLES'
            )
        ]);

        // ── 2. Derive scalar stats ───────────────────────────────────
        const totalOrders = Number(orderStats?.totalOrders ?? 0);
        const revenue = Number(orderStats?.totalRevenue ?? 0);

        // ── 3. Shape recent orders ───────────────────────────────────
        const detailedRecentOrders = recentOrders.map(order => ({
            id: order.id,
            status: order.status,
            paymentStatus: order.payment_status,
            statusLabel: resolveOrderLabel(order.status, order.payment_status),
            table: order.session?.table?.table_number ?? '-',
            amount: Number(order.total_amount ?? 0).toFixed(0),
            time: formatTime(order.created_at),
            timestamp: order.created_at
        }));

        // ── 4. Shape recent menu items ───────────────────────────────
        const recentMenuItemsForUI = recentMenuItems.map(item => {
            const plain = item.get({ plain: true });
            const categoryNames = (plain.categories ?? []).map(c => c.name);
            return {
                id: plain.id,
                name: plain.name,
                price: plain.price,
                image: plain.image,
                is_veg: plain.is_veg,
                is_spicy: plain.is_spicy,
                is_popular: plain.is_popular,
                categoryNames,
                menuName: categoryNames[0] ?? null,
                created_at: plain.created_at
            };
        });

        // ── 5. Build unified activity feed in a single pass ──────────
        // Previous code did 3 separate .map() passes then merged + sorted.
        // Now we build all entries in one unified structure and sort once.
        const activityEntries = [
            ...recentOrders.map(order => ({
                id: `order-${order.id}`,
                type: 'ORDER',
                message: resolveOrderLabel(order.status, order.payment_status),
                table: order.session?.table?.table_number ?? 'N/A',
                meta: `₹${Number(order.total_amount ?? 0).toFixed(0)} • #${order.id}`,
                time: formatTime(order.created_at),
                _ts: new Date(order.created_at).getTime()
            })),

            ...recentMenuItems.map(item => ({
                id: `menu-${item.id}`,
                type: 'MENU',
                message: `New dish added: ${item.name}`,
                table: '-',
                meta: `₹${Number(item.price ?? 0).toFixed(0)} • ${item.get('categories')?.[0]?.name ?? 'Menu'}`,
                time: formatTime(item.created_at),
                _ts: new Date(item.created_at).getTime()
            })),

            ...recentTables.map(table => ({
                id: `table-${table.id}`,
                type: 'TABLE',
                message: `New table added: ${table.table_number}`,
                table: table.table_number,
                meta: 'Status: Active',
                time: formatTime(table.created_at),
                _ts: new Date(table.created_at).getTime()
            }))
        ];

        // Sort by timestamp DESC, take top N, strip internal _ts field
        const recentActivity = activityEntries
            .sort((a, b) => b._ts - a._ts)
            .slice(0, ACTIVITY_LIMIT)
            .map(({ _ts, ...entry }) => entry);

        // ── 6. Final response ────────────────────────────────────────
        return successResponse(res, 'Dashboard stats retrieved successfully', {
            stats: {
                totalOrders,
                activeTables: tablesCount,
                tablesWithQr: tablesWithQrCount,
                revenue,
                menuItems: menuItemsCount
            },
            recentOrders: detailedRecentOrders,
            recentMenuItems: recentMenuItemsForUI,
            recentActivity,
            trendingItems: []   // placeholder — wire up when analytics are ready
        });

    } catch (error) {
        console.error('[DASHBOARD][FATAL]', error);
        return errorResponse(res, 'Failed to retrieve dashboard stats', 'GET_DASHBOARD_STATS_ERROR');
    }
};
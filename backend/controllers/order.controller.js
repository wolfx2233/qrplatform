import models from '../models/index.js';
import {
    successResponse,
    errorResponse,
    notFoundResponse,
    forbiddenResponse
} from '../utils/response.js';

const {
    sequelize,
    Order,
    OrderItem,
    Cart,
    CartItem,
    MenuItem,
    Session
} = models;



export const createOrder = async (req, res) => {
    const session = req.session;
    console.log("[Order] Creating order for session:", session.id);

    const transaction = await sequelize.transaction();

    try {
        const cart = await Cart.findOne({
            where: { session_id: session.id },
            include: {
                model: CartItem,
                as: 'items',
                include: {
                    model: MenuItem,
                    as: 'menuItem'
                }
            },
            transaction
        });

        if (!cart || cart.items.length === 0) {
            console.warn("[Order] Cart empty or not found for session:", session.id);
            await transaction.rollback();
            return forbiddenResponse(res, 'Cart is empty');
        }

        console.log("[Order] Cart found with items:", cart.items.length);

        let totalAmount = 0;

        const order = await Order.create({
            session_id: session.id,
            status: 'PLACED',
            total_amount: 0
        }, { transaction });

        console.log("[Order] Order record created:", order.id);

        for (const item of cart.items) {
            if (!item.menuItem) {
                console.warn(`[Order] Item ${item.menu_item_id} has no associated menuItem, skipping.`);
                continue;
            }

            const price = parseFloat(item.menuItem.price);
            const quantity = item.quantity;
            const itemName = item.menuItem.name || 'Unknown Item';

            console.log(`[Order] Adding item: ${itemName}, Qty: ${quantity}, Price: ${price}`);
            totalAmount += price * quantity;

            await OrderItem.create({
                order_id: order.id,
                menu_item_id: item.menu_item_id,
                quantity,
                price_snapshot: price,
                item_name_snapshot: itemName
            }, { transaction });
        }

        order.total_amount = totalAmount;
        await order.save({ transaction });
        console.log("[Order] Total amount updated:", totalAmount);

        await CartItem.destroy({
            where: { cart_id: cart.id },
            transaction
        });
        console.log("[Order] Cart cleared successfully.");

        await transaction.commit();
        console.log("[Order] Order committed successfully.");

        // Fetch the full order with items to return to frontend
        const fullOrder = await Order.findByPk(order.id, {
            include: {
                model: OrderItem,
                as: 'items',
                include: {
                    model: MenuItem,
                    as: 'menuItem'
                }
            }
        });

        return successResponse(
            res,
            'Order placed successfully',
            fullOrder,
            201
        );

    } catch (error) {
        console.error('[Order] Create Order Error Details:', error);
        await transaction.rollback();
        return errorResponse(
            res,
            'Failed to create order',
            'CREATE_ORDER_ERROR'
        );
    }
};



export const getSessionOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { session_id: req.session.id },
            include: {
                model: OrderItem,
                as: 'items',
                include: {
                    model: MenuItem,
                    as: 'menuItem'
                }
            },
            order: [['created_at', 'DESC']]
        });

        // Map orders to include serialized items with frontend-friendly names
        const formattedOrders = orders.map(order => {
            const plainOrder = order.get({ plain: true });
            return {
                ...plainOrder,
                items: (plainOrder.items || []).map(item => ({
                    ...item,
                    name: item.item_name_snapshot,
                    price: item.price_snapshot
                }))
            };
        });

        return successResponse(
            res,
            'Orders retrieved successfully',
            formattedOrders
        );

    } catch (error) {
        return errorResponse(
            res,
            'Failed to retrieve orders',
            'GET_SESSION_ORDERS_ERROR'
        );
    }
};



export const getRestaurantOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [
                {
                    model: Session,
                    as: 'session',
                    where: { restaurant_id: req.restaurant.id },
                    include: {
                        model: models.QRToken,
                        as: 'qrToken',
                        include: {
                            model: models.RestaurantTable,
                            as: 'table'
                        }
                    }
                },
                {
                    model: OrderItem,
                    as: 'items'
                }
            ],
            order: [['created_at', 'DESC']]
        });

        // Map orders to include serialized items with frontend-friendly names
        const formattedOrders = orders.map(order => {
            const plainOrder = order.get({ plain: true });
            const tableNumber = plainOrder.session?.qrToken?.table?.table_number || plainOrder.session?.table_id || '?';

            return {
                ...plainOrder,
                // Add frontend helper fields
                table: `Table ${tableNumber}`,
                time: new Date(plainOrder.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                subtotal: plainOrder.total_amount,
                charges: 0, // Placeholder for service charges
                total: plainOrder.total_amount,
                items: (plainOrder.items || []).map(item => ({
                    ...item,
                    name: item.item_name_snapshot,
                    price: item.price_snapshot
                }))
            };
        });

        return successResponse(
            res,
            'Orders retrieved successfully',
            formattedOrders
        );

    } catch (error) {
        return errorResponse(
            res,
            'Failed to retrieve orders',
            'GET_RESTAURANT_ORDERS_ERROR'
        );
    }
};

// PATCH /order/:id/status
export const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate against the ENUMs in your Order model
        const validStatuses = ['PLACED', 'PREPARING', 'SERVED', 'COMPLETED'];
        if (!status || !validStatuses.includes(status.toUpperCase())) {
            return errorResponse(res, 'Invalid order status', 'VALIDATION_ERROR', { validStatuses }, 400);
        }

        // Find order and include session to ensure it belongs to this restaurant
        const order = await Order.findByPk(id, {
            include: {
                model: Session,
                as: 'session',
                where: { restaurant_id: req.restaurant.id }
            }
        });

        if (!order) {
            return notFoundResponse(res, 'Order');
        }

        order.status = status.toUpperCase();
        await order.save();

        // 🟢 Fetch AGAIN with full associations for the frontend
        const fullOrder = await Order.findByPk(id, {
            include: [
                {
                    model: Session,
                    as: 'session',
                    include: {
                        model: models.QRToken,
                        as: 'qrToken',
                        include: {
                            model: models.RestaurantTable,
                            as: 'table'
                        }
                    }
                },
                {
                    model: OrderItem,
                    as: 'items'
                }
            ]
        });

        const plainOrder = fullOrder.get({ plain: true });
        const tableNumber = plainOrder.session?.qrToken?.table?.table_number || plainOrder.session?.table_id || '?';

        const formattedOrder = {
            ...plainOrder,
            table: `Table ${tableNumber}`,
            time: new Date(plainOrder.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            subtotal: plainOrder.total_amount,
            total: plainOrder.total_amount,
            items: (plainOrder.items || []).map(item => ({
                ...item,
                name: item.item_name_snapshot,
                price: item.price_snapshot
            }))
        };

        return successResponse(res, 'Order status updated successfully', formattedOrder);

    } catch (error) {
        console.error('Update Order Status Error:', error);
        return errorResponse(res, 'Failed to update order status', 'UPDATE_ORDER_STATUS_ERROR');
    }
};

export const seedMockOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Ensure Restaurant exists
        let [restaurant] = await models.Restaurant.findOrCreate({
            where: { owner_id: userId },
            defaults: {
                name: 'The Grand Emerald',
                address: '123 Luxury Lane, Foodie City',
                status: 'ACTIVE'
            }
        });

        // 2. Ensure Menu exists
        let [menu] = await models.Menu.findOrCreate({
            where: { restaurant_id: restaurant.id },
            defaults: { name: 'Main Menu', description: 'Our primary selection' }
        });

        // 3. Ensure an active subscription exists (required by middleware)
        await models.Subscription.findOrCreate({
            where: { restaurant_id: restaurant.id, status: 'ACTIVE' },
            defaults: {
                plan: 'PREMIUM',
                status: 'ACTIVE',
                starts_at: new Date(),
                ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            }
        });

        // 3. Create common Menu Items
        const itemTemplates = [
            { name: 'Classic Truffle Burger', price: 450, description: 'Premium beef with black truffle aioli', is_veg: false },
            { name: 'Paneer Tikka Grill', price: 320, description: 'Smoky tandoori paneer skewers', is_veg: true },
            { name: 'Fresh Lime Soda', price: 120, description: 'Cool and refreshing', is_veg: true }
        ];

        const dbItems = [];
        for (const item of itemTemplates) {
            const [dbItem] = await models.MenuItem.findOrCreate({
                where: { name: item.name, restaurant_id: restaurant.id },
                defaults: {
                    ...item,
                    restaurant_id: restaurant.id,
                    menu_id: menu.id
                }
            });
            dbItems.push(dbItem);
        }

        // 4. Create live tables with orders
        const tableConfigs = [
            { num: 1, status: 'PLACED', payment: 'PENDING', notes: 'Please make it extra crispy!' },
            { num: 5, status: 'PREPARING', payment: 'PAID', notes: null },
            { num: 8, status: 'SERVED', payment: 'PAID', notes: null }
        ];

        for (const config of tableConfigs) {
            const [table] = await models.RestaurantTable.findOrCreate({
                where: { restaurant_id: restaurant.id, table_number: config.num.toString() },
                defaults: { restaurant_id: restaurant.id, table_number: config.num.toString() }
            });

            const [qr] = await models.QRToken.findOrCreate({
                where: { table_id: table.id, is_active: true },
                defaults: { token: `t_${userId}_${config.num}_${Date.now()}` }
            });

            const [session] = await models.Session.findOrCreate({
                where: { table_id: table.id, status: 'ACTIVE' },
                defaults: {
                    restaurant_id: restaurant.id,
                    qr_token_id: qr.id,
                    customer_name: `Table ${config.num} Guest`
                }
            });

            // Create Order
            const [order] = await models.Order.findOrCreate({
                where: { session_id: session.id, status: config.status },
                defaults: {
                    total_amount: 0,
                    payment_status: config.payment,
                    payment_method: 'UPI',
                    special_notes: config.notes
                }
            });

            // Add Items if none exist
            const existingItemsCount = await models.OrderItem.count({ where: { order_id: order.id } });
            if (existingItemsCount === 0) {
                let total = 0;
                for (let i = 0; i < 2; i++) {
                    const mi = dbItems[Math.floor(Math.random() * dbItems.length)];
                    const qty = config.num === 1 ? 2 : 1;
                    await models.OrderItem.create({
                        order_id: order.id,
                        menu_item_id: mi.id,
                        quantity: qty,
                        price_snapshot: mi.price,
                        item_name_snapshot: mi.name,
                        notes: mi.name.includes('Burger') ? 'Medium rare' : null
                    });
                    total += mi.price * qty;
                }
                await order.update({ total_amount: total });
            }
        }

        return successResponse(res, 'Live orders seeded! Refresh your dashboard to see table service in action.');

    } catch (error) {
        console.error('Seeding error:', error);
        return errorResponse(res, 'Failed to seed mock orders', 'SEED_ERROR');
    }
};
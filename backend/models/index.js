import { DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/database.js';

// 1. Import Model Definitions
import UserDef from './User.js';
import RestaurantDef from './Restaurant.js';
import SubscriptionDef from './Subscription.js';
import RestaurantTableDef from './Table.js';
import QRTokenDef from './QRToken.js';
import SessionDef from './Session.js';
import CartDef from './Cart.js';
import CartItemDef from './CartItems.js';
import MenuDef from './Menu.js';
import MenuItemDef from './MenuItem.js';
import OrderDef from './Order.js';
import OrderItemDef from './OrderItems.js';

// 2. Initialize Models
const models = {
    User: UserDef(sequelize, DataTypes),
    Restaurant: RestaurantDef(sequelize, DataTypes),
    Subscription: SubscriptionDef(sequelize, DataTypes),
    RestaurantTable: RestaurantTableDef(sequelize, DataTypes),
    QRToken: QRTokenDef(sequelize, DataTypes),
    Session: SessionDef(sequelize, DataTypes),
    Cart: CartDef(sequelize, DataTypes),
    CartItem: CartItemDef(sequelize, DataTypes),
    Menu: MenuDef(sequelize, DataTypes),
    MenuItem: MenuItemDef(sequelize, DataTypes),
    Order: OrderDef(sequelize, DataTypes),
    OrderItem: OrderItemDef(sequelize, DataTypes),
};

// 3. Define Associations
// Using full object references to ensure Sequelize registers them correctly

// --- Users & Restaurants ---
models.User.hasOne(models.Restaurant, {
    foreignKey: 'owner_id',
    as: 'restaurant',
});
models.Restaurant.belongsTo(models.User, {
    foreignKey: 'owner_id',
    as: 'owner',
});

// --- Subscriptions ---
models.Restaurant.hasMany(models.Subscription, {
    foreignKey: 'restaurant_id',
    as: 'subscriptions',
    onDelete: 'CASCADE',
});
models.Subscription.belongsTo(models.Restaurant, {
    foreignKey: 'restaurant_id',
    as: 'restaurant',
});

// --- Restaurant Tables & QR Tokens ---
models.Restaurant.hasMany(models.RestaurantTable, {
    foreignKey: 'restaurant_id',
    as: 'tables',
    onDelete: 'CASCADE',
});
models.RestaurantTable.belongsTo(models.Restaurant, {
    foreignKey: 'restaurant_id',
    as: 'restaurant',
});

models.RestaurantTable.hasMany(models.QRToken, {
    foreignKey: 'table_id',
    as: 'qrTokens',
    onDelete: 'CASCADE',
});
models.QRToken.belongsTo(models.RestaurantTable, {
    foreignKey: 'table_id',
    as: 'table',
});

// --- Sessions ---
models.Restaurant.hasMany(models.Session, {
    foreignKey: 'restaurant_id',
    as: 'sessions',
    onDelete: 'CASCADE',
});
models.Session.belongsTo(models.Restaurant, {
    foreignKey: 'restaurant_id',
    as: 'restaurant',
});

models.QRToken.hasMany(models.Session, {
    foreignKey: 'qr_token_id',
    as: 'sessions',
    onDelete: 'CASCADE',
});
models.Session.belongsTo(models.QRToken, {
    foreignKey: 'qr_token_id',
    as: 'qrToken',
});

models.Session.belongsTo(models.RestaurantTable, {
    foreignKey: 'table_id',
    as: 'table',
});
models.RestaurantTable.hasMany(models.Session, {
    foreignKey: 'table_id',
    as: 'tableSessions',
    onDelete: 'CASCADE',
});

// --- Menus & Menu Items (THE FIX) ---
models.Restaurant.hasMany(models.Menu, {
    foreignKey: 'restaurant_id',
    as: 'menus',
    onDelete: 'CASCADE',
});
models.Menu.belongsTo(models.Restaurant, {
    foreignKey: 'restaurant_id',
    as: 'restaurant',
});

// Many-to-Many via Junction Table
models.MenuItem.belongsToMany(models.Menu, {
    through: 'menu_item_categories',
    foreignKey: 'menu_item_id',
    otherKey: 'menu_id',
    as: 'categories',
    onDelete: 'CASCADE',
    timestamps: false
});
models.Menu.belongsToMany(models.MenuItem, {
    through: 'menu_item_categories',
    foreignKey: 'menu_id',
    otherKey: 'menu_item_id',
    as: 'items',
    onDelete: 'CASCADE',
    timestamps: false
});

// Primary Category (Direct Link)
// RENAME alias to 'menuData' or 'primaryMenu' to prevent collision with categories join
models.MenuItem.belongsTo(models.Menu, {
    foreignKey: 'menu_id',
    as: 'menuData', 
});
models.Menu.hasMany(models.MenuItem, {
    foreignKey: 'menu_id',
    as: 'directItems',
    onDelete: 'CASCADE',
});

// --- Carts ---
models.Session.hasOne(models.Cart, {
    foreignKey: 'session_id',
    as: 'cart',
    onDelete: 'CASCADE',
});
models.Cart.belongsTo(models.Session, {
    foreignKey: 'session_id',
    as: 'session',
});

models.Cart.hasMany(models.CartItem, {
    foreignKey: 'cart_id',
    as: 'items',
    onDelete: 'CASCADE',
});
models.CartItem.belongsTo(models.Cart, {
    foreignKey: 'cart_id',
    as: 'cart',
});

models.MenuItem.hasMany(models.CartItem, {
    foreignKey: 'menu_item_id',
    as: 'cartItems',
    onDelete: 'CASCADE',
});
models.CartItem.belongsTo(models.MenuItem, {
    foreignKey: 'menu_item_id',
    as: 'menuItem',
});

// --- Orders ---
models.Session.hasMany(models.Order, {
    foreignKey: 'session_id',
    as: 'orders',
    onDelete: 'CASCADE',
});
models.Order.belongsTo(models.Session, {
    foreignKey: 'session_id',
    as: 'session',
});

models.Order.hasMany(models.OrderItem, {
    foreignKey: 'order_id',
    as: 'items',
    onDelete: 'CASCADE',
});
models.OrderItem.belongsTo(models.Order, {
    foreignKey: 'order_id',
    as: 'order',
});

models.MenuItem.hasMany(models.OrderItem, {
    foreignKey: 'menu_item_id',
    as: 'orderItems',
});
models.OrderItem.belongsTo(models.MenuItem, {
    foreignKey: 'menu_item_id',
    as: 'menuItem',
});

// 4. Attach Sequelize
models.sequelize = sequelize;
models.Sequelize = Sequelize;

export default models;
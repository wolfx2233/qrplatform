import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, Clock, Package, CheckCircle2, XCircle, 
    RefreshCw, ShoppingBag, AlertCircle, Loader2,
    ChevronRight, UtensilsCrossed, Calendar
} from 'lucide-react';
import { api, formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';

const OrderHistoryDrawer = ({ isOpen, onClose }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [reordering, setReordering] = useState(false);
    const [reorderStatus, setReorderStatus] = useState({ show: false, message: '', type: '' });

    const { addToCart, fetchCart } = useCart();

    // Fetch order history when drawer opens
    useEffect(() => {
        if (isOpen) {
            fetchOrderHistory();
        }
    }, [isOpen]);

    const fetchOrderHistory = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.getSessionOrders();
            // Handle both array response and paginated response
            let ordersData = [];
            
            if (Array.isArray(response)) {
                ordersData = response;
            } else if (response?.data) {
                ordersData = Array.isArray(response.data) ? response.data : [];
            } else if (response?.orders) {
                ordersData = Array.isArray(response.orders) ? response.orders : [];
            }
            
            // Ensure each order has a valid ID for display and proper item structure
            const processedOrders = ordersData.map(order => ({
                ...order,
                displayId: order.order_number || 
                           (order.id ? String(order.id) : 'N/A'),
                // Ensure items is always an array and has proper structure
                items: (order.items || []).map(item => ({
                    ...item,
                    // Ensure item has the correct structure for addToCart
                    id: item.menu_item?.id || item.menu_item_id || item.id,
                    name: item.name || item.menu_item?.name || 'Item',
                    price: item.price || item.menu_item?.price || 0,
                    quantity: item.quantity || 1
                })),
                total_amount: order.total_amount || order.total || 0,
                status: order.status || 'pending'
            }));
            
            setOrders(processedOrders);
        } catch (err) {
            console.error('Failed to fetch order history:', err);
            setError(err.message || 'Failed to load order history');
        } finally {
            setLoading(false);
        }
    };

    const handleReOrder = async (order) => {
        if (!order.items || order.items.length === 0) {
            setReorderStatus({
                show: true,
                message: 'This order has no items to reorder',
                type: 'error'
            });
            setTimeout(() => setReorderStatus({ show: false, message: '', type: '' }), 3000);
            return;
        }

        setReordering(true);
        let successCount = 0;
        let failCount = 0;
        const failedItems = [];

        try {
            // Add each item from the previous order to cart
            for (const item of order.items) {
                try {
                    // Create a proper item object that matches what addToCart expects
                    const menuItem = {
                        id: item.id || item.menu_item_id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity || 1,
                        // Include any other properties needed by addToCart
                        ...item
                    };
                    
                    if (!menuItem.id) {
                        console.warn('Item missing ID:', item);
                        failedItems.push(item.name || 'Unknown item');
                        failCount++;
                        continue;
                    }
                    
                    // Call addToCart with the full item object and quantity
                    await addToCart(menuItem, menuItem.quantity);
                    successCount++;
                } catch (err) {
                    console.error(`Failed to add item ${item.name}:`, err);
                    failedItems.push(item.name || 'Unknown item');
                    failCount++;
                }
            }

            // Refresh cart to update UI
            await fetchCart();

            // Show success message
            if (successCount > 0) {
                let message = `Added ${successCount} item${successCount > 1 ? 's' : ''} to your cart`;
                if (failCount > 0) {
                    message += ` (${failCount} failed: ${failedItems.join(', ')})`;
                }
                setReorderStatus({
                    show: true,
                    message: message,
                    type: successCount > 0 && failCount === 0 ? 'success' : 'warning'
                });
                setTimeout(() => setReorderStatus({ show: false, message: '', type: '' }), 4000);
            } else {
                setReorderStatus({
                    show: true,
                    message: 'Failed to add items to cart. Please try again.',
                    type: 'error'
                });
                setTimeout(() => setReorderStatus({ show: false, message: '', type: '' }), 3000);
            }
        } catch (err) {
            console.error('Reorder error:', err);
            setReorderStatus({
                show: true,
                message: 'Failed to reorder. Please try again.',
                type: 'error'
            });
            setTimeout(() => setReorderStatus({ show: false, message: '', type: '' }), 3000);
        } finally {
            setReordering(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'pending': { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' },
            'confirmed': { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Confirmed' },
            'preparing': { icon: RefreshCw, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Preparing' },
            'ready': { icon: CheckCircle2, color: 'text-indigo-600', bg: 'bg-indigo-50', label: 'Ready' },
            'delivered': { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Delivered' },
            'cancelled': { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Cancelled' }
        };
        const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
        const Icon = config.icon;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
                <Icon size={12} />
                {config.label}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Invalid date';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Invalid date';
            return date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (err) {
            console.error('Date formatting error:', err);
            return 'Invalid date';
        }
    };

    // Safe function to get order display ID
    const getOrderDisplayId = (order) => {
        if (order.order_number) return order.order_number;
        if (order.id) {
            const idStr = String(order.id);
            return idStr.length > 6 ? `#${idStr.slice(-6)}` : `#${idStr}`;
        }
        return '#N/A';
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-midnight/60 backdrop-blur-sm z-100"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.3 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-101 flex flex-col"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-periwinkle/20 px-5 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-violet/10 flex items-center justify-center">
                                    <Clock size={18} className="text-violet" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-midnight">Order History</h2>
                                    <p className="text-xs text-midnight/50">Your past orders</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl hover:bg-whisper transition-colors"
                            >
                                <X size={20} className="text-midnight/40" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 size={32} className="text-violet animate-spin mb-3" />
                                    <p className="text-sm text-midnight/60">Loading your orders...</p>
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                                    <AlertCircle size={48} className="text-red-400 mb-4" />
                                    <p className="text-sm text-midnight/70 mb-2">{error}</p>
                                    <button
                                        onClick={fetchOrderHistory}
                                        className="mt-4 px-4 py-2 bg-violet text-white text-sm font-semibold rounded-xl hover:bg-iris transition"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : orders.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                                    <div className="w-20 h-20 bg-whisper rounded-full flex items-center justify-center mb-4">
                                        <UtensilsCrossed size={32} className="text-periwinkle" />
                                    </div>
                                    <h3 className="text-lg font-bold text-midnight mb-2">No orders yet</h3>
                                    <p className="text-sm text-midnight/60 max-w-xs">
                                        Your culinary journey starts here. Place your first order to see it appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-periwinkle/20">
                                    {orders.map((order, index) => (
                                        <motion.div
                                            key={order.id || order.order_number || index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="p-5 hover:bg-whisper/30 transition-colors"
                                        >
                                            {/* Order Header */}
                                            <div 
                                                className="flex items-start justify-between cursor-pointer"
                                                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        {getStatusBadge(order.status)}
                                                        <span className="text-xs font-mono text-midnight/40">
                                                            {getOrderDisplayId(order)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-midnight/50">
                                                        <Calendar size={12} />
                                                        <span>{formatDate(order.created_at || order.createdAt)}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-right">
                                                        <p className="text-sm font-bold text-midnight">
                                                            {formatCurrency(order.total_amount || order.total || 0)}
                                                        </p>
                                                        <p className="text-[10px] text-midnight/40">
                                                            {order.items?.length || 0} items
                                                        </p>
                                                    </div>
                                                    <ChevronRight 
                                                        size={18} 
                                                        className={`text-midnight/40 transition-transform ${expandedOrder === order.id ? 'rotate-90' : ''}`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Expanded Content */}
                                            <AnimatePresence>
                                                {expandedOrder === order.id && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="mt-4 pt-4 border-t border-periwinkle/20">
                                                            {/* Order Items */}
                                                            <div className="space-y-3 mb-4">
                                                                {order.items?.map((item, idx) => (
                                                                    <div key={idx} className="flex items-start gap-3">
                                                                        {item.image ? (
                                                                            <img 
                                                                                src={item.image} 
                                                                                alt={item.name}
                                                                                className="w-12 h-12 rounded-lg object-cover"
                                                                            />
                                                                        ) : (
                                                                            <div className="w-12 h-12 bg-whisper rounded-lg flex items-center justify-center">
                                                                                <Package size={20} className="text-periwinkle" />
                                                                            </div>
                                                                        )}
                                                                        <div className="flex-1">
                                                                            <p className="text-sm font-semibold text-midnight">{item.name || 'Item'}</p>
                                                                            <p className="text-xs text-midnight/50">Qty: {item.quantity || 0}</p>
                                                                        </div>
                                                                        <p className="text-sm font-medium text-midnight">
                                                                            {formatCurrency((item.price || 0) * (item.quantity || 1))}
                                                                        </p>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {/* Re-order Button */}
                                                            {order.status?.toLowerCase() !== 'cancelled' && (
                                                                <button
                                                                    onClick={() => handleReOrder(order)}
                                                                    disabled={reordering}
                                                                    className="w-full py-2.5 bg-violet/10 hover:bg-violet/20 text-violet font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                >
                                                                    {reordering ? (
                                                                        <>
                                                                            <Loader2 size={16} className="animate-spin" />
                                                                            Adding to cart...
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <RefreshCw size={16} />
                                                                            Re-order All Items
                                                                        </>
                                                                    )}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Reorder Status Toast */}
                        <AnimatePresence>
                            {reorderStatus.show && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 20 }}
                                    className={`fixed bottom-20 left-4 right-4 max-w-md mx-auto p-3 rounded-xl shadow-lg ${
                                        reorderStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                        reorderStatus.type === 'warning' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                        'bg-red-50 text-red-600 border border-red-200'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {reorderStatus.type === 'success' && <CheckCircle2 size={18} />}
                                        {reorderStatus.type === 'warning' && <AlertCircle size={18} />}
                                        {reorderStatus.type === 'error' && <XCircle size={18} />}
                                        <span className="text-sm font-medium">{reorderStatus.message}</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default OrderHistoryDrawer;
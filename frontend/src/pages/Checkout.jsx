import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, ShoppingBag, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import Layout from '../layouts/Layout';

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, totalPrice, placeOrder } = useCart();

    // Form state
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    // Scroll to top when component mounts
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    // Redirect if cart is empty and not placing order
    useEffect(() => {
        if (cartItems.length === 0 && !isPlacingOrder) {
            navigate('/');
        }
    }, [cartItems, navigate, isPlacingOrder]);

    // Handle form submission
    const handlePlaceOrder = async () => {
        setIsPlacingOrder(true);
        console.log("[Checkout] Starting order placement...");

        try {
            // Place order - the response from placeOrder is typically the unwrapped data due to our interceptor
            const response = await placeOrder();

            // Check if response has data property or is the data itself
            const orderData = response.data || response;

            console.log("[Checkout] Order placed successfully:", orderData);

            // Navigate to confirmation page
            navigate('/order-confirmation', { state: { orderData } });
        } catch (error) {
            console.error("[Checkout] Order failed:", error);
            alert(error.message || "Something went wrong while placing your order. Please try again.");
            setIsPlacingOrder(false);
        }
    };

    if (cartItems.length === 0) {
        return null;
    }

    return (
        <Layout>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-md mx-auto px-4 py-6 pb-32"
            >
                {/* Header - Professional & Clean */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-gray-600 hover:text-black mb-6 transition-colors group"
                    >
                        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-medium">Back to Menu</span>
                    </button>
                    <div className="relative text-center">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                        >
                            <h1 className="text-[18px] font-semibold text-gray-900 mb-1 tracking-tight">
                                Review Your Order
                            </h1>
                            <p className="text-[13px] text-gray-500">
                                Please check your items before placing order
                            </p>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Order Summary Card - Clean Design */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-5"
                >
                    {/* Card Header */}
                    <div className="bg-white border-b border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                        <ShoppingBag size={18} className="text-gray-700" />
                                </div>
                                <div>
                                        <h2 className="font-semibold text-gray-900 text-[14px]">Your Order</h2>
                                        <p className="text-[11px] text-gray-500">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                    <p className="text-[11px] text-gray-500">Total Amount</p>
                                    <p className="text-[16px] font-semibold text-gray-900">₹{totalPrice.toFixed(0)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Items List */}
                    <div className="p-5">
                        <div className="space-y-4">
                            {cartItems.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + index * 0.1 }}
                                    className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 transition-colors group"
                                >
                                    <div className="relative">
                                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                            {item.menuItem?.image || item.image ? (
                                                <img
                                                    src={item.menuItem?.image || item.image}
                                                    alt={item.menuItem?.name || item.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                    <ShoppingBag size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="absolute -top-2 -right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center border border-white">
                                            <span className="text-white text-[11px] font-medium">{item.quantity}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-[13px] font-semibold text-gray-900 mb-0.5">{item.menuItem?.name || item.name}</h3>
                                        <p className="text-[11px] text-gray-500">₹{item.menuItem?.price || item.price} × {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[13px] font-semibold text-gray-900">
                                            ₹{((item.menuItem?.price || item.price) * item.quantity).toFixed(0)}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Total with linear background */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="mt-6 pt-5 border-t-2 border-gray-100"
                        >
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-[13px] text-gray-600 mb-1">Total Amount</p>
                                        <p className="text-[11px] text-gray-500">{cartItems.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[18px] font-semibold text-gray-900">
                                            ₹{totalPrice.toFixed(0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Info Card - Attractive Design */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-violet-50 border border-violet-100 rounded-lg p-3 mb-6 flex items-center gap-3"
                >
                    <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center shrink-0 border border-violet-100">
                        <span className="text-[18px]">👨‍🍳</span>
                    </div>
                    <div>
                        <h3 className="font-semibold text-violet-900 text-[13px] mb-0.5">Freshly Prepared</h3>
                        <p className="text-[11px] text-violet-700 leading-relaxed">
                            Your order will be cooked fresh with care just for you!
                        </p>
                    </div>
                </motion.div>

                {/* Place Order Button - Fixed at bottom with premium design */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 z-50"
                >
                    <div className="max-w-md mx-auto">
                        {/* Place Order Button - Minimal */}
                        <button
                            onClick={handlePlaceOrder}
                            disabled={isPlacingOrder}
                            className="w-full h-9 font-medium text-[13px] rounded-md transition-opacity bg-violet text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                        >
                            <AnimatePresence mode="wait">
                                {isPlacingOrder ? (
                                    <motion.div
                                        key="loading"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex items-center gap-2 relative z-10"
                                    >
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        <span>Processing...</span>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="ready"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex items-center gap-2 relative z-10"
                                    >
                                        <span>Place Order</span>
                                        <ChevronRight size={16} className="opacity-80" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </Layout >
    );
};

export default Checkout;

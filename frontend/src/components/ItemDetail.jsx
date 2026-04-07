import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingCart, Sparkles, Check, Star, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ItemDetail = ({ item, isOpen, onClose, onAddToCart }) => {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

    // Reset quantity when modal opens
    React.useEffect(() => {
        if (isOpen) {
            setQuantity(1);
            setIsAdding(false);
        }
    }, [isOpen]);

    const handleIncrement = () => setQuantity(q => q + 1);
    const handleDecrement = () => setQuantity(q => Math.max(1, q - 1));

    const handleAdd = () => {
        setIsAdding(true);
        onAddToCart(item, quantity);

        // Delay close for smooth animation
        setTimeout(() => {
            onClose();
        }, 600);
    };

    return (
        <AnimatePresence>
            {isOpen && item && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-black/60 pointer-events-auto"
                        onClick={onClose}
                    />

                    {/* Drawer / Modal */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{
                            duration: 0.45,
                            ease: [0.32, 0.72, 0, 1]
                        }}
                        style={{ willChange: 'transform' }}
                        className="w-full max-w-md bg-white pointer-events-auto max-h-[90vh] overflow-hidden flex flex-col border border-[var(--border)] rounded-t-[8px] sm:rounded-[8px]"
                    >
                        {/* Image / header */}
                        <div className="relative w-full h-52 bg-gray-100 overflow-hidden">
                            {item.image ? (
                                <>
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                    />
                                </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Sparkles size={48} />
                                </div>
                            )}
                            <button
                                onClick={onClose}
                                className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-md border border-[var(--border)] bg-white text-[var(--text-primary)] hover:bg-[var(--whisper)] transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-5 py-4 flex-1 overflow-y-auto no-scrollbar">
                            {/* Title */}
                            <motion.h2
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="mb-2"
                            >
                                <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</span>
                                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--violet)', marginLeft: '8px' }}>₹{item.price}</span>
                            </motion.h2>

                            {/* Badges Row - Popular & Spicy */}
                            {(item.isPopular || item.isSpicy) && (
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.12 }}
                                    className="flex gap-2 mb-3"
                                >
                                    {item.isPopular && (
                                        <div className="bg-amber-50 text-amber-700 px-2 py-1 rounded-md flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em]">
                                            <Star size={12} fill="white" />
                                            <span>Popular</span>
                                        </div>
                                    )}
                                    {item.isSpicy && (
                                        <div className="bg-red-50 text-red-700 px-2 py-1 rounded-md flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em]">
                                            <Flame size={12} fill="white" />
                                            <span>Spicy</span>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* Categories Tags */}
                            {(item.categories || item.categoryNames) && (
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.15 }}
                                    className="flex gap-2 mb-4 flex-wrap"
                                >
                                    {(item.categoryNames || item.categories).map((cat, idx) => (
                                        <span
                                            key={idx}
                                            className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full capitalize"
                                        >
                                            {typeof cat === 'string' ? cat : cat.name}
                                        </span>
                                    ))}
                                </motion.div>
                            )}

                            {/* Description */}
                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-gray-600 mb-4 leading-relaxed text-[13px]"
                            >
                                {item.description}
                            </motion.p>
                        </div>

                        {/* Footer */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="px-5 py-4 bg-white border-t border-gray-200 space-y-3"
                        >
                            {/* Quantity Selector */}
                            <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900 text-[13px]">Quantity</span>
                                <div className="flex items-center gap-2 bg-gray-50 rounded-md p-1 border border-gray-200">
                                    <motion.button
                                        whileTap={{ scale: 1 }}
                                        onClick={handleDecrement}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
                                    >
                                        <Minus size={14} className="text-gray-700" />
                                    </motion.button>
                                    <span className="font-medium text-[13px] w-6 text-center">{quantity}</span>
                                    <motion.button
                                        whileTap={{ scale: 1 }}
                                        onClick={handleIncrement}
                                        className="w-8 h-8 flex items-center justify-center bg-[var(--violet)] text-white rounded-md hover:opacity-90 transition-opacity"
                                    >
                                        <Plus size={14} />
                                    </motion.button>
                                </div>
                            </div>

                            {/* Add to Cart Button */}
                            <motion.button
                                whileHover={{ scale: 1 }}
                                whileTap={{ scale: 1 }}
                                onClick={handleAdd}
                                disabled={isAdding}
                                className="w-full btn-primary flex items-center justify-between px-4"
                            >
                                <AnimatePresence mode="wait">
                                    {isAdding ? (
                                        <motion.div
                                            key="success"
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            className="flex items-center gap-2"
                                        >
                                            <Check size={18} className="text-white" />
                                            <span>Added</span>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="add"
                                            initial={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-center gap-2"
                                        >
                                            <ShoppingCart size={18} />
                                            <span>Add to order</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {!isAdding && (
                                    <span className="text-[13px] font-medium text-white">
                                        ₹{(item.price * quantity).toFixed(0)}
                                    </span>
                                )}
                            </motion.button>
                        </motion.div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ItemDetail;


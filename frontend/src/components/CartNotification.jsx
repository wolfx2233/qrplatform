import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShoppingCart } from 'lucide-react';

const CartNotification = ({ show, itemName, quantity }) => {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: -30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -30, scale: 0.9 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    className="fixed top-20 left-1/2 -translate-x-1/2 z-60 pointer-events-none"
                >
                    <div className="bg-white border border-[var(--border)] px-4 py-3 rounded-lg shadow-sm flex items-center gap-3 min-w-70">
                        <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--violet)', color: '#fff' }}>
                            <Check size={16} />
                        </div>
                        <div className="flex-1">
                            <p className="text-[13px] font-medium text-[var(--text-primary)]">Added to cart</p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                                {quantity}x {itemName}
                            </p>
                        </div>
                        <ShoppingCart size={18} className="text-[var(--violet)]" />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CartNotification;

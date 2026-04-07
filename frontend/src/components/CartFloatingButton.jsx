import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

const CartFloatingButton = ({ onClick }) => {
    const { totalItems, totalPrice } = useCart();

    return (
        <AnimatePresence>
            {totalItems > 0 && (
                <div className="fixed left-0 right-0 z-40 pointer-events-none flex justify-center"
                    style={{ bottom: '16px', padding: '0 16px' }}>
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={onClick}
                        className="w-full pointer-events-auto flex justify-between items-center"
                        style={{
                            background: 'var(--white)',
                            border: '1px solid var(--border)',
                            minHeight: '40px',
                            maxWidth: '480px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            transition: 'border-color 0.15s ease, background 0.1s ease',
                            color: 'var(--text-primary)'
                        }}
                        whileHover={{}}
                    >
                        <div className="flex items-center gap-3">
                            <div style={{
                                padding: '6px',
                                borderRadius: '6px',
                                background: 'var(--whisper)'
                            }}>
                                <ShoppingBag size={18} strokeWidth={2} />
                            </div>
                            <div className="text-left">
                                <span style={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    lineHeight: 1,
                                    display: 'block'
                                }}>
                                    {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                                </span>
                                <span style={{
                                    fontSize: '12px',
                                    color: 'var(--text-muted)',
                                    marginTop: '4px',
                                    display: 'block'
                                }}>
                                    Ready to order
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <span style={{
                                    fontSize: '12px',
                                    color: 'var(--text-muted)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    fontWeight: 600,
                                    display: 'block'
                                }}>
                                    Total
                                </span>
                                <span style={{
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    lineHeight: 1,
                                    marginTop: '4px',
                                    display: 'block'
                                }}>
                                    ₹{totalPrice.toFixed(0)}
                                </span>
                            </div>
                            <div style={{
                                padding: '6px',
                                borderRadius: '6px',
                                background: 'var(--whisper)'
                            }}>
                                <ArrowRight size={16} strokeWidth={2} />
                            </div>
                        </div>
                    </motion.button>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CartFloatingButton;

import React from 'react';
import { Plus, Flame, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const MenuItem = ({ item }) => {
    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="flex gap-4 p-4 bg-white cursor-pointer"
            style={{
                minHeight: '120px',
                borderBottom: '1.5px solid rgba(196,184,248,0.25)',
                transition: 'all 0.3s ease'
            }}
        >
            {/* Image */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-24 h-24 shrink-0 overflow-hidden relative"
                style={{
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-sm)',
                    background: 'var(--whisper)'
                }}
            >
                {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ 
                        color: 'rgba(30,26,46,0.4)', 
                        fontSize: '12px',
                        fontFamily: 'var(--font-body)'
                    }}>
                        No Image
                    </div>
                )}

                {/* Popular Badge */}
                {item.isPopular && (
                    <motion.div
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-center gap-1.5"
                        style={{
                            background: '#F59E0B',
                            color: 'var(--white)',
                            padding: '4px 8px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '10px',
                            fontWeight: 700,
                            fontFamily: 'var(--font-body)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        <Star size={10} fill="white" />
                        <span>Popular</span>
                    </motion.div>
                )}
            </motion.div>

            {/* Content */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                    <div className="flex items-start gap-2">
                        <h3 style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: 800,
                            fontSize: '18px',
                            lineHeight: 1.3,
                            color: 'var(--midnight)',
                            flex: 1
                        }}>
                            {item.name}
                        </h3>

                        {/* Spicy Badge */}
                        {item.isSpicy && (
                            <div className="flex items-center gap-1 shrink-0"
                                style={{
                                    background: '#FF5F56',
                                    color: 'var(--white)',
                                    padding: '4px 8px',
                                    borderRadius: 'var(--radius-sm)',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    fontFamily: 'var(--font-body)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    boxShadow: 'var(--shadow-sm)'
                                }}>
                                <Flame size={10} fill="white" />
                                <span>Spicy</span>
                            </div>
                        )}
                    </div>

                    <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '14px',
                        lineHeight: 1.6,
                        color: 'rgba(30,26,46,0.65)',
                        marginTop: '6px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        {item.description}
                    </p>
                </div>

                <div className="flex justify-between items-end mt-2">
                    <span style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        color: 'var(--violet)'
                    }}>
                        ₹{Number(item.price).toFixed(2)}
                    </span>

                    <button
                        className="menu-item-add-btn"
                        aria-label="Add to cart"
                    >
                        <Plus size={18} strokeWidth={2} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default React.memo(MenuItem);

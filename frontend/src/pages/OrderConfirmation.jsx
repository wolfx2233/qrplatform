import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChefHat, ShoppingBag, Receipt, House } from 'lucide-react';
import Layout from '../layouts/Layout';

// Floating food particle
const Particle = ({ emoji, style }) => (
    <motion.div
        className="absolute pointer-events-none select-none text-2xl"
        style={style}
        initial={{ opacity: 0, y: 0, rotate: 0 }}
        animate={{
            opacity: [0, 1, 1, 0],
            y: -120,
            rotate: Math.random() > 0.5 ? 20 : -20,
            x: (Math.random() - 0.5) * 60
        }}
        transition={{ duration: 2.5, ease: 'easeOut', delay: style.delay }}
    >
        {emoji}
    </motion.div>
);

const FOOD_EMOJIS = ['🍜', '✨', '🍛', '⭐', '🫕', '🌟', '🥘', '💫'];

const OrderConfirmation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const orderData = location.state?.orderData;
    const [showParticles, setShowParticles] = useState(false);
    const [particles, setParticles] = useState([]);

    useEffect(() => {
        if (!orderData) navigate('/');
    }, [orderData, navigate]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Burst particles after check animates in
        const t = setTimeout(() => {
            setParticles(
                Array.from({ length: 10 }, (_, i) => ({
                    id: i,
                    emoji: FOOD_EMOJIS[i % FOOD_EMOJIS.length],
                    style: {
                        left: `${20 + Math.random() * 60}%`,
                        top: '35%',
                        delay: i * 0.12
                    }
                }))
            );
            setShowParticles(true);
        }, 600);
        return () => clearTimeout(t);
    }, []);

    if (!orderData) return null;

    const {
        items = [],
        total_amount,
        totalPrice: providedTotalPrice,
        id,
        orderId: providedOrderId,
        estimatedTime = 15
    } = orderData;

    const displayOrderId = providedOrderId || id;
    const displayTotalPrice = Number(providedTotalPrice || total_amount || 0);

    return (
        <Layout>
            <div className="min-h-screen relative overflow-hidden"
                style={{
                    background: 'linear-gradient(160deg, #0f0f14 0%, #1a1425 50%, #0f1420 100%)',
                    fontFamily: "'DM Sans', sans-serif"
                }}
            >
                {/* Google Font */}
                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

                    .receipt-hole {
                        width: 14px; height: 14px;
                        background: #0f0f14;
                        border-radius: 50%;
                        flex-shrink: 0;
                    }

                    .status-pill {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        padding: 4px 10px;
                        border-radius: 20px;
                        font-size: 11px;
                        font-weight: 500;
                        letter-spacing: 0.04em;
                        background: rgba(139, 92, 246, 0.15);
                        border: 1px solid rgba(139, 92, 246, 0.3);
                        color: #c4b5fd;
                    }

                    .status-dot {
                        width: 6px; height: 6px;
                        border-radius: 50%;
                        background: #a78bfa;
                        animation: pulse-dot 1.5s ease-in-out infinite;
                    }

                    @keyframes pulse-dot {
                        0%, 100% { opacity: 1; transform: scale(1); }
                        50% { opacity: 0.4; transform: scale(0.8); }
                    }

                    .receipt-card {
                        background: #ffffff;
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow:
                            0 0 0 1px rgba(255,255,255,0.05),
                            0 40px 80px rgba(0,0,0,0.6),
                            0 0 120px rgba(109, 40, 217, 0.08);
                    }

                    .item-row:not(:last-child) {
                        border-bottom: 1px dashed #f0f0f0;
                        padding-bottom: 12px;
                        margin-bottom: 12px;
                    }

                    .glow-ring {
                        box-shadow:
                            0 0 0 1px rgba(139, 92, 246, 0.4),
                            0 0 30px rgba(139, 92, 246, 0.25),
                            0 0 60px rgba(139, 92, 246, 0.1);
                    }

                    .bg-noise {
                        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
                    }
                `}</style>

                {/* Ambient background blobs */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div style={{
                        position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)',
                        width: '600px', height: '600px', borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(109,40,217,0.12) 0%, transparent 70%)',
                        filter: 'blur(40px)'
                    }} />
                    <div style={{
                        position: 'absolute', bottom: '10%', right: '-10%',
                        width: '400px', height: '400px', borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
                        filter: 'blur(40px)'
                    }} />
                </div>

                {/* Floating particles */}
                <AnimatePresence>
                    {showParticles && particles.map(p => (
                        <Particle key={p.id} emoji={p.emoji} style={p.style} />
                    ))}
                </AnimatePresence>

                <div className="max-w-sm mx-auto px-4 py-10 relative z-10">

                    {/* Success ring + check */}
                    <div className="flex flex-col items-center mb-8">
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.2 }}
                            className="glow-ring mb-5"
                            style={{
                                width: 72, height: 72, borderRadius: '50%',
                                background: 'linear-gradient(135deg, #6d28d9, #4f46e5)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}
                        >
                            <Check size={30} color="#fff" strokeWidth={2.5} />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="text-center"
                        >
                            <h1 style={{
                                fontSize: 20, fontWeight: 600, color: '#f9f9f9',
                                marginBottom: 6, letterSpacing: '-0.02em'
                            }}>
                                Order confirmed
                            </h1>
                            <p style={{ fontSize: 13, color: '#6b7280' }}>
                                Sit back — your food is on its way 🍽️
                            </p>
                        </motion.div>
                    </div>

                    {/* Status pill */}
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.65 }}
                        className="flex justify-center mb-6"
                    >
                        <div className="status-pill">
                            <ChefHat size={12} />
                            <span className="status-dot" />
                            Kitchen is preparing · ~{estimatedTime} mins
                        </div>
                    </motion.div>

                    {/* Receipt card */}
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: 0.75, type: 'spring', stiffness: 120, damping: 20 }}
                        className="receipt-card mb-6"
                    >
                        {/* Receipt header */}
                        <div style={{
                            background: 'linear-gradient(135deg, #3b0764 0%, #1e1b4b 100%)',
                            padding: '18px 20px 22px',
                            position: 'relative'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <p style={{ fontSize: 10, color: 'rgba(196,181,253,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
                                        Order ID
                                    </p>
                                    <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 15, color: '#e9d5ff', fontWeight: 500, letterSpacing: '0.15em' }}>
                                        #{displayOrderId}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: 10, color: 'rgba(196,181,253,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
                                        Time
                                    </p>
                                    <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: '#c4b5fd' }}>
                                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>

                            {/* Ticket punch holes */}
                            <div style={{
                                position: 'absolute', bottom: -7, left: 0, right: 0,
                                display: 'flex', justifyContent: 'space-between', padding: '0 10px'
                            }}>
                                {Array.from({ length: 13 }).map((_, i) => (
                                    <div key={i} className="receipt-hole" />
                                ))}
                            </div>
                        </div>

                        {/* Receipt body */}
                        <div style={{ padding: '24px 20px 20px' }}>

                            {/* Section label */}
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                marginBottom: 16, paddingBottom: 12,
                                borderBottom: '1px solid #f3f4f6'
                            }}>
                                <Receipt size={13} color="#9ca3af" />
                                <span style={{ fontSize: 10, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>
                                    Items ordered
                                </span>
                            </div>

                            {/* Items */}
                            <div style={{ marginBottom: 16 }}>
                                {items.map((item, idx) => {
                                    const itemName = item.item_name_snapshot || item.name || item.menuItem?.name || 'Item';
                                    const itemPrice = Number(item.price_snapshot || item.price || item.menuItem?.price || 0);
                                    const itemImage = item.image || item.menuItem?.image;

                                    return (
                                        <div key={item.id || idx} className="item-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div style={{
                                                    width: 38, height: 38, borderRadius: 8,
                                                    background: '#f9fafb', border: '1px solid #f0f0f0',
                                                    overflow: 'hidden', flexShrink: 0,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                }}>
                                                    {itemImage
                                                        ? <img src={itemImage} alt={itemName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        : <ShoppingBag size={14} color="#d1d5db" />
                                                    }
                                                </div>
                                                <div>
                                                    <p style={{ fontSize: 13, fontWeight: 500, color: '#111827', marginBottom: 2, lineHeight: 1.3 }}>
                                                        {itemName}
                                                    </p>
                                                    <p style={{ fontSize: 11, color: '#9ca3af' }}>
                                                        {item.quantity}× · ₹{itemPrice} each
                                                    </p>
                                                </div>
                                            </div>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                                                ₹{(itemPrice * Number(item.quantity || 0)).toFixed(0)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Dashed divider with side notches */}
                            <div style={{ position: 'relative', margin: '16px -20px' }}>
                                <div style={{ borderTop: '1.5px dashed #e5e7eb', margin: '0 14px' }} />
                                <div style={{ position: 'absolute', left: 0, top: -7, width: 14, height: 14, background: '#0f0f14', borderRadius: '50%' }} />
                                <div style={{ position: 'absolute', right: 0, top: -7, width: 14, height: 14, background: '#0f0f14', borderRadius: '50%' }} />
                            </div>

                            {/* Total */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
                                <span style={{ fontSize: 13, color: '#6b7280' }}>Total paid</span>
                                <span style={{
                                    fontSize: 18, fontWeight: 600, color: '#111827',
                                    fontFamily: "'DM Mono', monospace"
                                }}>
                                    ₹{displayTotalPrice.toFixed(0)}
                                </span>
                            </div>
                        </div>

                        {/* Receipt footer */}
                        <div style={{
                            background: '#fafafa', borderTop: '1px solid #f3f4f6',
                            padding: '10px 20px', textAlign: 'center'
                        }}>
                            <p style={{ fontSize: 11, color: '#9ca3af', letterSpacing: '0.03em' }}>
                                Thank you for dining with us ✦
                            </p>
                        </div>
                    </motion.div>

                    {/* CTA */}
                    <motion.button
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/')}
                        style={{
                            width: '100%', height: 44, borderRadius: 12, border: 'none',
                            background: 'linear-gradient(135deg, #6d28d9, #4f46e5)',
                            color: '#fff', fontSize: 13, fontWeight: 500,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            gap: 8, cursor: 'pointer',
                            boxShadow: '0 4px 20px rgba(109,40,217,0.35)'
                        }}
                    >
                        <House size={16} />
                        Back to Menu
                    </motion.button>
                </div>
            </div>
        </Layout>
    );
};

export default OrderConfirmation;
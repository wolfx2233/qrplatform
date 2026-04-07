import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, totalPrice } = useCart();

    const handleProceedToCheckout = () => {
        // Close the cart drawer
        onClose();

        // Navigate to checkout page
        navigate('/checkout');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto transition-opacity"
                onClick={onClose}
            />

            {/* Drawer */}
            <div className="bg-white w-full max-w-md h-full pointer-events-auto transform translate-x-0 transition-transform duration-300 ease-out flex flex-col relative z-50"
                style={{ boxShadow: 'none', borderLeft: '1px solid var(--border)' }}>

                {/* Header */}
                <div className="relative z-10 border-b" style={{ background: 'var(--white)', borderColor: 'var(--border)', padding: '12px 16px' }}>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div style={{ padding: '6px', borderRadius: '6px', background: 'var(--whisper)', color: 'var(--violet)' }}>
                                <ShoppingBag size={20} strokeWidth={2} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '-0.3px', color: 'var(--text-primary)', marginBottom: '2px' }}>
                                    Your Order
                                </h2>
                                <p className="meta-text">
                                    {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="transition-colors"
                            style={{
                                padding: '6px',
                                borderRadius: '6px',
                                border: '1px solid var(--border)',
                                background: 'var(--white)',
                                color: 'var(--text-primary)'
                            }}
                        >
                            <X size={16} strokeWidth={2} />
                        </button>
                    </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-whisper">
                    {cartItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-10">
                            <div className="bg-whisper p-4 rounded-full mb-4 border border-(--border)">
                                <ShoppingBag size={48} className="text-periwinkle" />
                            </div>
                            <p className="text-sm font-semibold text-(--text-primary) mb-1">Your cart is empty</p>
                            <p className="text-[13px] text-(--text-secondary) mb-4">Add some items to get started.</p>
                            <button
                                onClick={onClose}
                                className="btn-primary"
                            >
                                Browse Menu
                            </button>
                        </div>
                    ) : (
                        cartItems.map(item => (
                            <div
                                key={item.id}
                                className="bg-white border rounded-lg"
                                style={{ borderColor: 'var(--border)', padding: '12px 16px' }}
                            >
                                <div className="flex gap-4">
                                    {/* Image */}
                                    <div className="w-20 h-20 bg-whisper rounded-lg overflow-hidden shrink-0 border"
                                        style={{ borderColor: 'var(--border)' }}>
                                        {item.menuItem?.image || item.image ? (
                                            <img
                                                src={item.menuItem?.image || item.image}
                                                alt={item.menuItem?.name || item.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-midnight/40 text-xs font-body">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {item.menuItem?.name || item.name}
                                            </h3>
                                            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--violet)' }}>
                                                ₹{((item.menuItem?.price || item.price) * item.quantity).toFixed(0)}
                                            </span>
                                        </div>
                                        <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                                            {item.menuItem?.description || item.description}
                                        </p>

                                        <div className="flex justify-between items-center">
                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-2 bg-whisper rounded-md p-1 border"
                                                style={{ borderColor: 'var(--border)' }}>
                                                <button
                                                    onClick={() => updateQuantity(item.id, -1)}
                                                    className="w-7 h-7 flex items-center justify-center bg-white rounded-md border transition-colors"
                                                    style={{ borderColor: 'var(--border)' }}
                                                >
                                                    <Minus size={14} className="text-midnight" />
                                                </button>
                                                <span className="text-sm font-medium w-6 text-center text-(--text-primary)">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, 1)}
                                                    className="w-7 h-7 flex items-center justify-center rounded-md text-white"
                                                    style={{ background: 'var(--violet)' }}
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="transition-colors"
                                                style={{
                                                    padding: '6px',
                                                    borderRadius: '6px',
                                                    color: 'var(--text-muted)'
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer with Design System */}
                {cartItems.length > 0 && (
                    <div className="bg-white border-t space-y-3"
                        style={{ borderColor: 'var(--border)', padding: '12px 16px' }}>
                        {/* Subtotal */}
                        <div className="flex justify-between items-center text-sm pb-2 border-b"
                            style={{ borderColor: 'var(--border)' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Subtotal</span>
                            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--violet)' }}>₹{totalPrice.toFixed(0)}</span>
                        </div>

                        {/* Total */}
                        <div className="flex justify-between items-center">
                            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>Total</span>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--violet)' }}>₹{totalPrice.toFixed(0)}</span>
                        </div>

                        {/* Checkout Button */}
                        <button
                            onClick={handleProceedToCheckout}
                            className="btn-primary w-full"
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartDrawer;


import React, { useState } from 'react';
import { ShoppingBag, Clock, ChefHat } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSession } from '../context/SessionContext';
import { useNavigate } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import OrderHistoryDrawer from '../components/OrderHistoryDrawer';
import CartFloatingButton from '../components/CartFloatingButton';


const Layout = ({ children }) => {
    const { totalItems } = useCart();
    const { sessionId, restaurantId, restaurant, loading, error } = useSession();

    // FIX 1: Use a single state to track which drawer is open — prevents both opening at once
    const [activeDrawer, setActiveDrawer] = useState(null); // null | 'cart' | 'history'

    const navigate = useNavigate();

    const [tableNumber, setTableNumber] = useState(null);
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const table = params.get('table');
        if (table) setTableNumber(table);
    }, []);


    return (
        <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>
            {/* Sticky Header */}
            <header className="navbar" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
                <div className="max-w-md mx-auto flex justify-between items-center w-full">
                    <div onClick={() => navigate('/')} className="cursor-pointer">
                        <div className="flex flex-col">
                            {restaurant?.logo ? (
                                <img src={restaurant.logo} alt={restaurant.name} style={{ height: '24px', objectFit: 'contain' }} />
                            ) : (
                                <h1 style={{
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: 'var(--text-primary)',
                                    letterSpacing: '-0.02em',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {restaurant?.name || 'HOTEL-M'}
                                </h1>
                            )}
                            {loading && <p style={{ 
                                fontSize: '9px',
                                marginTop: '4px',
                                color: 'rgba(30,26,46,0.4)',
                                fontFamily: 'var(--font-body)'
                            }}>Loading...</p>}
                            {error && <p style={{ 
                                fontSize: '9px',
                                marginTop: '4px',
                                color: '#FF5F56',
                                fontFamily: 'var(--font-body)'
                            }}>Offline</p>}
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {(tableNumber || localStorage.getItem('table_number') || sessionId) && (
                            <div style={{
                                background: 'var(--whisper)',
                                color: 'var(--text-primary)',
                                padding: '0 8px',
                                height: '24px',
                                borderRadius: '9999px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                border: '1px solid var(--border)'
                            }}>
                                <span style={{
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    color: 'var(--text-muted)'
                                }}>
                                    {tableNumber || localStorage.getItem('table_number')
                                        ? `Table ${tableNumber || localStorage.getItem('table_number')}`
                                        : `Session ${(sessionId || '').toString().slice(0, 4)}`}
                                </span>
                            </div>
                        )}

                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'history' ? null : 'history')}
                            style={{
                                width: '32px',
                                height: '32px',
                                minWidth: '32px',
                                minHeight: '32px',
                                borderRadius: '6px',
                                background: 'var(--white)',
                                border: '1px solid var(--border)',
                                color: 'var(--violet)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                padding: 0,
                            }}
                        >
                            <Clock size={20} strokeWidth={2} />
                        </button>

                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'cart' ? null : 'cart')}
                            style={{
                                position: 'relative',
                                width: '32px',
                                height: '32px',
                                minWidth: '32px',
                                minHeight: '32px',
                                borderRadius: '6px',
                                background: 'var(--violet)',
                                color: 'var(--white)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: 'none',
                                padding: 0,
                                transition: 'opacity 0.15s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.opacity = '0.88';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.opacity = '1';
                            }}
                        >
                            <ShoppingBag size={20} strokeWidth={2} />
                            {totalItems > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-4px',
                                    right: '-4px',
                                    minWidth: '18px',
                                    height: '18px',
                                    padding: '0 4px',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    lineHeight: '18px',
                                    color: 'var(--white)',
                                    background: '#FF5F56',
                                    borderRadius: '9999px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {totalItems}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="max-w-md min-h-[90vh] mx-auto pb-24"
                style={{ background: 'var(--bg)' }}>
                {restaurantId ? (
                    children
                ) : (
                    <div className="flex flex-col items-center justify-center text-center px-6 py-20">
                        <ChefHat size={48} style={{ color: 'var(--periwinkle)' }} className="mb-4" />
                        <h2 className="text-lg font-semibold mb-2"
                            style={{
                                fontFamily: 'var(--font-display)',
                                fontWeight: 800,
                                color: 'var(--midnight)'
                            }}>
                            Active Session Required
                        </h2>
                        <p className="text-sm max-w-xs"
                            style={{
                                fontFamily: 'var(--font-body)',
                                color: 'rgba(30,26,46,0.65)'
                            }}>
                            Please scan your table QR code or start a new session to view the menu and place orders.
                        </p>
                    </div>
                )}
            </main>

            {/* Footer / Branding */}
            <footer className="py-8 text-center text-sm border-t mt-8 mb-20"
                style={{
                    borderColor: 'rgba(196,184,248,0.25)',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    color: 'rgba(30,26,46,0.4)'
                }}>
                <p>© 2026 TVM IT Solutions</p>
                <p className="text-xs mt-1">Power by Hotel-M</p>
            </footer>

            {/* Cart UI - Hide on checkout and confirmation pages */}
            {!window.location.pathname.includes('/checkout') &&
                !window.location.pathname.includes('/order-confirmation') && (
                    <CartFloatingButton onClick={() => setActiveDrawer('cart')} />
                )}

            {/* FIX 2: Pass z-index and top-offset props so drawer's close button clears the navbar.
                Both drawers receive the same treatment — wrap them in a portal-like container
                that sits BELOW the navbar (top: navbar height) but above page content.        */}
            <div style={{
                position: 'fixed',
                top: 0,          // overlay starts from very top …
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 100,     // … but sits above navbar (z-50)
                pointerEvents: activeDrawer ? 'auto' : 'none',  // passthrough when closed
            }}>
                <CartDrawer
                    isOpen={activeDrawer === 'cart'}
                    onClose={() => setActiveDrawer(null)}
                />
                <OrderHistoryDrawer
                    isOpen={activeDrawer === 'history'}
                    onClose={() => setActiveDrawer(null)}
                />
            </div>

        </div>
    );
};

export default Layout;
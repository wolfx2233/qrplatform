import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import Overview from '../components/admin/Overview';
import TableManager from '../components/admin/TableManager';
import RestaurantProfile from '../components/admin/RestaurantProfile';
import MenuManager from '../components/admin/MenuManager';
import OrderManager from '../components/admin/OrderManager';
import { Loader2, Menu, Bell, ArrowRight, LayoutDashboard, ClipboardList, UtensilsCrossed, QrCode, Settings, X } from 'lucide-react';
import { api } from '../services/api';
import { logout } from '../utils/auth';

const AdminDashboard = ({ adminUser: adminUserProp = null }) => {
    const navigate = useNavigate();
    const [adminUser, setAdminUser] = useState(adminUserProp);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
    const [restaurant, setRestaurant] = useState(null);
    const [showNotification, setShowNotification] = useState(false);

    useEffect(() => {
        if (adminUserProp) setAdminUser(adminUserProp);
    }, [adminUserProp]);

    useEffect(() => {
        const controller = new AbortController();
        if (adminUser) {
            api.getRestaurant({ signal: controller.signal })
                .then(res => setRestaurant(res?.data ?? res))
                .catch(err => { if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') console.warn('Restaurant fetch failed'); });
        }
        return () => controller.abort();
    }, [adminUser]);

    useEffect(() => {
        if (!adminUser) {
            try {
                const userStr = localStorage.getItem('admin_user');
                if (userStr) setAdminUser(JSON.parse(userStr));
            } catch { /* ignore */ }
        }
        setLoading(false);
    }, [adminUser]);

    useEffect(() => {
        if (!adminUser) return;
        const controller = new AbortController();
        let intervalId = null;

        const checkOrders = async () => {
            try {
                const response = await api.getOrders({ signal: controller.signal });
                const ordersData = response.data || response || [];
                const pending = ordersData.filter(o => {
                    const s = (o.status || '').toLowerCase();
                    return s === 'pending' || s === 'placed';
                }).length;
                setPendingOrdersCount(pending);
            } catch (err) {
                if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
            }
        };

        const startPolling = () => {
            if (intervalId) return;
            checkOrders();
            intervalId = setInterval(checkOrders, 30000);
        };
        const stopPolling = () => { if (intervalId) { clearInterval(intervalId); intervalId = null; } };
        const onVisibilityChange = () => document.visibilityState === 'hidden' ? stopPolling() : startPolling();

        startPolling();
        document.addEventListener('visibilitychange', onVisibilityChange);
        return () => { document.removeEventListener('visibilitychange', onVisibilityChange); stopPolling(); controller.abort(); };
    }, [adminUser]);

    useEffect(() => {
        if (pendingOrdersCount > 0) {
            setShowNotification(true);
            const timer = setTimeout(() => setShowNotification(false), 4000);
            return () => clearTimeout(timer);
        }
    }, [pendingOrdersCount]);

    const handleLogout = () => logout(navigate);
    const handleTabChange = (tab) => { setActiveTab(tab); setIsSidebarOpen(false); };

    const content = useMemo(() => {
        switch (activeTab) {
            case 'overview': return <Overview onTabChange={handleTabChange} />;
            case 'orders': return <OrderManager />;
            case 'menu': return <MenuManager />;
            case 'tables': return <TableManager />;
            case 'settings': return <RestaurantProfile />;
            default: return <Overview />;
        }
    }, [activeTab]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
            <Loader2 size={32} className="animate-spin" style={{ color: 'var(--violet)' }} />
        </div>
    );

    const tabIcons = {
        overview: <LayoutDashboard size={16} style={{ color: 'var(--violet)' }} />,
        orders: <ClipboardList size={16} style={{ color: 'var(--violet)' }} />,
        menu: <UtensilsCrossed size={16} style={{ color: 'var(--violet)' }} />,
        tables: <QrCode size={16} style={{ color: 'var(--violet)' }} />,
        settings: <Settings size={16} style={{ color: 'var(--violet)' }} />,
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', fontFamily: "'DM Sans', sans-serif" }}>

            {/* Mobile backdrop */}
            {isSidebarOpen && (
                <div
                    onClick={() => setIsSidebarOpen(false)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(30,26,46,0.4)', zIndex: 40 }}
                    className="lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside style={{
                position: 'fixed', top: 0, left: 0, height: '100%', zIndex: 50,
                transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
                transition: 'transform 0.25s ease',
            }} className="lg:static lg:translate-x-0! lg:flex lg:shrink-0">
                <Sidebar
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    onLogout={handleLogout}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    adminUser={adminUser}
                    pendingOrdersCount={pendingOrdersCount}
                />
            </aside>

            {/* Main */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>

                {/* New order toast */}
                {showNotification && pendingOrdersCount > 0 && activeTab !== 'orders' && (
                    <div
                        onClick={() => { setActiveTab('orders'); setIsSidebarOpen(false); setShowNotification(false); }}
                        style={{
                            position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
                            zIndex: 200, background: 'var(--white)', border: '1px solid var(--border)',
                            borderRadius: 8, padding: '10px 16px', display: 'flex', alignItems: 'center',
                            gap: 10, cursor: 'pointer', boxShadow: '0 4px 16px rgba(30,26,46,0.08)',
                            minWidth: 260,
                        }}
                    >
                        <Bell size={16} style={{ color: 'var(--violet)' }} />
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                            {pendingOrdersCount} new {pendingOrdersCount === 1 ? 'order' : 'orders'} pending
                        </span>
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)', marginLeft: 'auto' }} />
                    </div>
                )}

                {/* Header */}
                <header style={{
                    height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 20px', background: 'var(--white)', borderBottom: '1px solid var(--border)',
                    position: 'sticky', top: 0, zIndex: 40,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {/* Hamburger */}
                        <button
                            onClick={() => setIsSidebarOpen(p => !p)}
                            className="lg:hidden"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }}
                            aria-label="Toggle sidebar"
                        >
                            {isSidebarOpen ? <X size={18} style={{ color: 'var(--text-secondary)' }} /> : <Menu size={18} style={{ color: 'var(--text-secondary)' }} />}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {tabIcons[activeTab]}
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                                {activeTab.replace('-', ' ')}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {/* Bell */}
                        <button
                            onClick={() => { setActiveTab('orders'); setIsSidebarOpen(false); }}
                            style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}
                        >
                            <Bell size={16} style={{ color: 'var(--text-muted)' }} />
                            {pendingOrdersCount > 0 && (
                                <span style={{
                                    position: 'absolute', top: 0, right: 0, width: 8, height: 8,
                                    background: '#ef4444', borderRadius: '50%', border: '1.5px solid var(--white)',
                                }} />
                            )}
                        </button>

                        {/* User */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, borderLeft: '1px solid var(--border)' }}>
                            <div
                                onClick={() => handleTabChange('settings')}
                                style={{
                                    width: 28, height: 28, borderRadius: 6, overflow: 'hidden',
                                    background: 'var(--violet)', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', cursor: 'pointer',
                                }}
                            >
                                {restaurant?.logo_url
                                    ? <img src={restaurant.logo_url} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    : <span style={{ color: 'white', fontSize: 11, fontWeight: 600 }}>{adminUser?.name?.charAt(0).toUpperCase() || '?'}</span>
                                }
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }} className="hidden md:block">
                                {adminUser?.name?.split(' ')[0] || 'Admin'}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <div style={{ flex: 1, padding: '24px 20px', overflowY: 'auto' }}>
                    {content}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;

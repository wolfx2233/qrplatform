import React, { useEffect, useState, useRef } from 'react';
import { UtensilsCrossed, Users, Loader2, DollarSign, Store, ArrowUpRight, Clock, ChefHat, CheckCircle2, Receipt, Wallet, ClipboardList, ShieldAlert, PhoneCall } from 'lucide-react';
import { api, formatCurrency } from '../../services/api';

const SUPPORT_PHONE = '87653678903';
const SUPPORT_PHONE_DISPLAY = '+91 87653 67890';

/* ── Stat Card ── */
const StatCard = ({ icon: Icon, title, value, onClick }) => (
    <div
        onClick={onClick}
        className="card"
        style={{ cursor: onClick ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 8 }}
    >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Icon size={16} style={{ color: 'var(--violet)' }} />
            <span className="section-label">{title}</span>
        </div>
        <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px', margin: 0 }}>{value}</p>
    </div>
);

/* ── Order status helper ── */
const getOrderStatus = (order) => {
    if (order.paymentStatus === 'PAID') return { label: 'Paid', icon: <Wallet size={11} />, color: '#2563eb', bg: 'rgba(37,99,235,0.08)' };
    switch (order.status) {
        case 'SERVED': return { label: 'Served', icon: <CheckCircle2 size={11} />, color: '#16a34a', bg: 'rgba(22,163,74,0.08)' };
        case 'PREPARING': return { label: 'Cooking', icon: <ChefHat size={11} />, color: '#d97706', bg: 'rgba(217,119,6,0.08)' };
        default: return { label: 'Received', icon: <Receipt size={11} />, color: 'var(--violet)', bg: 'var(--whisper)' };
    }
};

const Overview = ({ onTabChange }) => {
    const [stats, setStats] = useState({ totalOrders: 0, activeTables: 0, revenue: 0, menuItems: 0 });
    const [recentOrders, setRecentOrders] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [needsSetup, setNeedsSetup] = useState(false);
    const [subscription, setSubscription] = useState(null);
    const [subLoaded, setSubLoaded] = useState(false);
    const hasFetchedRef = useRef(false);

    useEffect(() => {
        if (hasFetchedRef.current) return;
        hasFetchedRef.current = true;

        const fetchStats = async () => {
            try {
                const res = await api.getDashboardStats();
                const data = res.data || res;
                if (data.stats) setStats(data.stats);
                setRecentOrders(data.recentOrders || []);
                setMenuItems(data.recentMenuItems || []);
            } catch (err) {
                if (err.status === 404) setNeedsSetup(true);
                else setError('Failed to load dashboard data. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        const fetchSub = async () => {
            try {
                const subRes = await api.subscriptions.getHistory();
                let arr = Array.isArray(subRes) ? subRes : Array.isArray(subRes?.data) ? subRes.data : null;
                if (arr?.length > 0) setSubscription(arr.find(s => s.status === 'ACTIVE') || arr[0]);
            } catch { /* non-fatal */ } finally { setSubLoaded(true); }
        };

        fetchStats();
        fetchSub();
    }, []);

    const daysLeft = subscription ? Math.max(0, Math.ceil((new Date(subscription.ends_at) - new Date()) / 86400000)) : 0;
    const isActive = subscription?.status === 'ACTIVE';

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--violet)' }} />
        </div>
    );

    if (needsSetup) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, textAlign: 'center', padding: '0 16px' }}>
            <div className="card" style={{ padding: 16, marginBottom: 16, display: 'inline-flex' }}>
                <Store size={20} style={{ color: 'var(--violet)' }} />
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Set up your restaurant</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, marginBottom: 16 }}>
                Create your venue profile to start tracking orders, revenue, and tables.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--violet)', background: 'var(--whisper)', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)' }}>
                <ArrowUpRight size={14} /> Go to Settings to get started
            </div>
        </div>
    );

    if (error) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, textAlign: 'center' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{error}</p>
            <button className="btn-ghost" onClick={() => window.location.reload()}>Retry</button>
        </div>
    );

    const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
    const adminName = adminUser?.name?.split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>

            {/* Greeting */}
            <div className="card" style={{ padding: '14px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <p className="section-label" style={{ marginBottom: 4 }}>
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </p>
                        <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                            {greeting}, {adminName}.
                        </h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{stats?.totalOrders ?? 0}</p>
                            <p className="meta-text">Orders</p>
                        </div>
                        <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{formatCurrency(stats?.revenue ?? 0)}</p>
                            <p className="meta-text">Revenue</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subscription banner */}
            {subLoaded && (
                <div style={{
                    padding: '12px 16px', borderRadius: 8, border: '1px solid',
                    borderColor: isActive && daysLeft > 30 ? 'rgba(22,163,74,0.2)' : isActive ? 'rgba(217,119,6,0.2)' : 'rgba(220,38,38,0.2)',
                    background: isActive && daysLeft > 30 ? 'rgba(22,163,74,0.05)' : isActive ? 'rgba(217,119,6,0.05)' : 'rgba(220,38,38,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                }}>
                    {subscription ? (
                        <>
                            <div>
                                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                                    {subscription.plan || 'Standard'} Plan
                                </p>
                                <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                                    {isActive
                                        ? `Valid till ${new Date(subscription.ends_at).toLocaleDateString('en-IN')}`
                                        : `Expired on ${new Date(subscription.ends_at).toLocaleDateString('en-IN')}`}
                                </p>
                                {!isActive && (
                                    <a href={`tel:${SUPPORT_PHONE}`} style={{ fontSize: 12, color: '#dc2626', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                        <PhoneCall size={12} /> Call to renew
                                    </a>
                                )}
                            </div>
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: isActive && daysLeft > 30 ? '#16a34a' : isActive ? '#d97706' : '#dc2626' }}>{daysLeft}</p>
                                <p className="meta-text">days left</p>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <ShieldAlert size={16} style={{ color: '#dc2626', flexShrink: 0 }} />
                            <div>
                                <p style={{ fontSize: 13, fontWeight: 500, color: '#dc2626', margin: 0 }}>No Active Subscription</p>
                                <a href={`tel:${SUPPORT_PHONE}`} style={{ fontSize: 12, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                    <PhoneCall size={12} /> {SUPPORT_PHONE_DISPLAY}
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                <StatCard icon={ClipboardList} title="Total Orders" value={stats?.totalOrders ?? 0} onClick={() => onTabChange('orders')} />
                <StatCard icon={Users} title="Tables" value={stats?.activeTables ?? 0} onClick={() => onTabChange('tables')} />
                <StatCard icon={DollarSign} title="Revenue" value={formatCurrency(stats?.revenue ?? 0)} onClick={() => onTabChange('orders')} />
                <StatCard icon={UtensilsCrossed} title="Menu Items" value={stats?.menuItems ?? 0} onClick={() => onTabChange('menu')} />
            </div>

            {/* Recent panels */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>

                {/* Recent Orders */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Recent Orders</h3>
                        <ClipboardList size={14} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                        {recentOrders.length > 0 ? recentOrders.map(order => {
                            const s = getOrderStatus(order);
                            return (
                                <div
                                    key={order.id}
                                    onClick={() => onTabChange('orders')}
                                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--whisper)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'var(--midnight)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <span style={{ color: 'white', fontSize: 11, fontWeight: 600 }}>{order.table}</span>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>#{order.id}</span>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 500, padding: '1px 6px', borderRadius: 4, background: s.bg, color: s.color }}>
                                                {s.icon}{s.label}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                                            <Clock size={10} />{order.time}
                                        </div>
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>₹{order.amount}</span>
                                </div>
                            );
                        }) : (
                            <div style={{ padding: '40px 16px', textAlign: 'center' }}>
                                <ClipboardList size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                                <p className="meta-text">No orders yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Menu Items */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Menu Items</h3>
                        <UtensilsCrossed size={14} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                        {menuItems.length > 0 ? menuItems.map(item => (
                            <div
                                key={item.id}
                                onClick={() => onTabChange('menu')}
                                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--whisper)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <div style={{ width: 36, height: 36, borderRadius: 6, overflow: 'hidden', background: 'var(--whisper)', flexShrink: 0 }}>
                                    {item.image
                                        ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><UtensilsCrossed size={14} style={{ color: 'var(--border)' }} /></div>
                                    }
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                                    <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
                                        {(item.categoryNames || []).slice(0, 2).map(cat => (
                                            <span key={cat} style={{ fontSize: 10, color: 'var(--violet)', background: 'var(--whisper)', padding: '1px 5px', borderRadius: 3 }}>{cat}</span>
                                        ))}
                                    </div>
                                </div>
                                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>₹{item.price}</span>
                            </div>
                        )) : (
                            <div style={{ padding: '40px 16px', textAlign: 'center' }}>
                                <UtensilsCrossed size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                                <p className="meta-text">No menu items yet</p>
                            </div>
                        )}
                    </div>
                    {menuItems.length > 0 && (
                        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <div style={{ background: 'var(--whisper)', borderRadius: 6, padding: '6px 0', textAlign: 'center' }}>
                                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{menuItems.filter(i => i.is_veg).length}</p>
                                <p className="meta-text">Veg</p>
                            </div>
                            <div style={{ background: 'var(--whisper)', borderRadius: 6, padding: '6px 0', textAlign: 'center' }}>
                                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{menuItems.filter(i => !i.is_veg).length}</p>
                                <p className="meta-text">Non-Veg</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Overview;

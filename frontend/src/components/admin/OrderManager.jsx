import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { Clock, CheckCircle2, ChefHat, AlertCircle, Store, ArrowUpRight, UtensilsCrossed, Loader2, RefreshCw, Search, X, History, Zap, Wallet } from 'lucide-react';
import { api, formatCurrency } from '../../services/api';

const LIVE_STATUSES = ['PLACED', 'PENDING', 'PREPARING', 'COOKING', 'SERVED'];
const HISTORY_STATUSES = ['COMPLETED', 'PAID'];

const getStatusStyle = (status) => {
    const s = (status || '').toUpperCase();
    switch (s) {
        case 'PLACED':
        case 'PENDING': return { color: '#d97706', bg: 'rgba(217,119,6,0.08)', border: 'rgba(217,119,6,0.2)' };
        case 'PREPARING':
        case 'COOKING': return { color: '#2563eb', bg: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.2)' };
        case 'SERVED': return { color: '#16a34a', bg: 'rgba(22,163,74,0.08)', border: 'rgba(22,163,74,0.2)' };
        case 'COMPLETED': return { color: 'var(--text-muted)', bg: 'var(--whisper)', border: 'var(--border)' };
        case 'PAID': return { color: 'var(--violet)', bg: 'var(--whisper)', border: 'var(--border)' };
        default: return { color: 'var(--text-muted)', bg: 'var(--whisper)', border: 'var(--border)' };
    }
};

const OrderManager = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [needsSetup, setNeedsSetup] = useState(false);
    const [activeTab, setActiveTab] = useState('live');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchOrders = useCallback(async (isSilent = false) => {
        if (needsSetup) return;
        if (!isSilent) setLoading(true);
        setRefreshing(true);
        try {
            const response = await api.getOrders();
            const data = response.data || response;
            setOrders(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err) {
            if (err.status === 404 || err.status === 403) setNeedsSetup(true);
            else setError(err.message || 'Failed to load orders');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [needsSetup]);

    useEffect(() => {
        fetchOrders(false);
        const interval = setInterval(() => { if (!document.hidden) fetchOrders(true); }, 15000);
        return () => clearInterval(interval);
    }, [fetchOrders]);

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            const response = await api.updateOrderStatus(orderId, newStatus);
            const updated = response.data || response;
            setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
        } catch { alert('Failed to update order status'); }
    };

    const filteredOrders = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        const tabFiltered = orders.filter(o => {
            const s = (o.status || '').toUpperCase();
            return activeTab === 'live' ? LIVE_STATUSES.includes(s) : HISTORY_STATUSES.includes(s);
        });
        if (!q) return tabFiltered;
        return tabFiltered.filter(o =>
            String(o.id).includes(q) ||
            String(o.table || '').toLowerCase().includes(q) ||
            (o.status || '').toLowerCase().includes(q) ||
            (o.items || []).some(item => (item.name || '').toLowerCase().includes(q))
        );
    }, [orders, activeTab, searchQuery]);

    const liveCount = orders.filter(o => LIVE_STATUSES.includes((o.status || '').toUpperCase())).length;
    const historyCount = orders.filter(o => HISTORY_STATUSES.includes((o.status || '').toUpperCase())).length;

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
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>No Venue Found</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, marginBottom: 16 }}>
                Create your restaurant profile before managing orders.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--violet)', background: 'var(--whisper)', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)' }}>
                <ArrowUpRight size={14} /> Go to Settings
            </div>
        </div>
    );

    return (
        <div style={{ maxWidth: 1000 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Orders</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Real-time table service monitoring</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        onClick={() => fetchOrders(false)}
                        disabled={refreshing}
                        style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <RefreshCw size={14} style={{ color: 'var(--text-muted)', animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 500, color: 'var(--violet)', background: 'var(--whisper)', padding: '4px 10px', borderRadius: 20, border: '1px solid var(--border)' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--violet)', display: 'inline-block' }} />
                        {refreshing ? 'Syncing...' : 'Live'}
                    </div>
                </div>
            </div>

            {/* Tabs + Search */}
            <div className="card" style={{ padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 4, background: 'var(--whisper)', padding: 3, borderRadius: 6 }}>
                    {[
                        { id: 'live', label: 'Live', icon: <Zap size={12} />, count: liveCount },
                        { id: 'history', label: 'History', icon: <History size={12} />, count: historyCount },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setSearchQuery(''); }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                                borderRadius: 4, border: activeTab === tab.id ? '1px solid var(--border)' : 'none',
                                background: activeTab === tab.id ? 'var(--white)' : 'transparent',
                                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                                color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                            }}
                        >
                            {tab.icon}{tab.label}
                            {tab.count > 0 && (
                                <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 5px', borderRadius: 10, background: activeTab === tab.id ? 'var(--violet)' : 'var(--border)', color: activeTab === tab.id ? 'white' : 'var(--text-muted)' }}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                <div style={{ position: 'relative', width: 220 }}>
                    <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search order, table, dish..."
                        style={{ width: '100%', height: 32, paddingLeft: 30, paddingRight: searchQuery ? 28 : 10, fontSize: 12 }}
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                            <X size={12} style={{ color: 'var(--text-muted)' }} />
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div style={{ marginBottom: 12, padding: '10px 14px', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 6, fontSize: 13, color: '#dc2626', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{error}</span>
                    <button onClick={() => fetchOrders(false)} style={{ fontSize: 11, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
                </div>
            )}

            {/* Order cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {filteredOrders.map(order => {
                    const ss = getStatusStyle(order.status);
                    const isNew = ['PLACED', 'PENDING'].includes((order.status || '').toUpperCase());
                    return (
                        <div
                            key={order.id}
                            className="card"
                            style={{ padding: 0, overflow: 'hidden', borderColor: isNew ? 'rgba(217,119,6,0.3)' : 'var(--border)' }}
                        >
                            {/* Order header */}
                            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>#{order.id}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4, background: 'var(--midnight)', color: 'white' }}>{order.table}</span>
                                        <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                                            <Clock size={10} />{order.time}
                                        </span>
                                    </div>
                                </div>
                                <span style={{ fontSize: 10, fontWeight: 500, padding: '3px 8px', borderRadius: 4, background: ss.bg, color: ss.color, border: `1px solid ${ss.border}`, textTransform: 'uppercase' }}>
                                    {order.status}
                                </span>
                            </div>

                            {/* Items */}
                            <div style={{ padding: '10px 14px', background: 'var(--whisper)', borderBottom: '1px solid var(--border)' }}>
                                {(order.items || []).map(item => (
                                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, minWidth: 20 }}>x{item.quantity}</span>
                                            <div>
                                                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>{item.name}</p>
                                                {item.notes && (
                                                    <p style={{ fontSize: 10, color: '#d97706', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: 3 }}>
                                                        <AlertCircle size={9} />{item.notes}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', flexShrink: 0 }}>{formatCurrency(item.price * item.quantity)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Total */}
                            <div style={{ padding: '8px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                                <span className="section-label">Total</span>
                                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{formatCurrency(order.total_amount)}</span>
                            </div>

                            {/* Actions */}
                            {activeTab === 'live' && (
                                <div style={{ padding: '10px 14px' }}>
                                    {isNew && (
                                        <button
                                            onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                                            className="btn-primary"
                                            style={{ width: '100%', gap: 6 }}
                                        >
                                            <ChefHat size={14} /> Start Cooking
                                        </button>
                                    )}
                                    {['PREPARING', 'COOKING'].includes((order.status || '').toUpperCase()) && (
                                        <button
                                            onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                                            style={{ width: '100%', height: 32, background: '#2563eb', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                        >
                                            <UtensilsCrossed size={14} /> Set Served
                                        </button>
                                    )}
                                    {(order.status || '').toUpperCase() === 'SERVED' && (
                                        <button
                                            onClick={() => handleUpdateStatus(order.id, 'COMPLETED')}
                                            style={{ width: '100%', height: 32, background: '#16a34a', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                        >
                                            <CheckCircle2 size={14} /> Mark Completed
                                        </button>
                                    )}
                                </div>
                            )}
                            {activeTab === 'history' && order.updated_at && (
                                <div style={{ padding: '8px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span className="section-label">Completed</span>
                                    <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                                        {new Date(order.updated_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Empty state */}
            {!loading && filteredOrders.length === 0 && (
                <div style={{ padding: '48px 16px', textAlign: 'center', background: 'var(--white)', border: '1px dashed var(--border)', borderRadius: 8, marginTop: 8 }}>
                    {searchQuery ? (
                        <>
                            <Search size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: '0 0 4px' }}>No results for "{searchQuery}"</p>
                            <p className="meta-text" style={{ marginBottom: 12 }}>Try searching by order ID, table, or dish name.</p>
                            <button className="btn-ghost" onClick={() => setSearchQuery('')}>Clear search</button>
                        </>
                    ) : activeTab === 'live' ? (
                        <>
                            <Clock size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: '0 0 4px' }}>No active orders</p>
                            <p className="meta-text">New orders will appear here automatically.</p>
                        </>
                    ) : (
                        <>
                            <History size={24} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
                            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: '0 0 4px' }}>No order history yet</p>
                            <p className="meta-text">Completed and paid orders will show up here.</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default OrderManager;

import { Home, ClipboardList, UtensilsCrossed, QrCode, Settings, LogOut, X } from 'lucide-react';

const Sidebar = ({ activeTab, onTabChange, onLogout, isOpen, onClose, adminUser, pendingOrdersCount }) => {
    const navItems = [
        { id: 'overview', label: 'Overview', icon: Home },
        { id: 'orders', label: 'Orders', icon: ClipboardList, badge: pendingOrdersCount > 0 ? pendingOrdersCount : null },
        { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
        { id: 'tables', label: 'Tables & QR', icon: QrCode },
        { id: 'settings', label: 'Profile', icon: Settings },
    ];

    return (
        <aside style={{
            width: 220, height: '100vh', display: 'flex', flexDirection: 'column',
            background: 'var(--white)', borderRight: '1px solid var(--border)',
        }}>
            {/* Brand */}
            <div style={{ height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                    Hotel<span style={{ color: 'var(--violet)' }}>M</span>
                </span>
                <button onClick={onClose} className="lg:hidden" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
                    <X size={16} style={{ color: 'var(--text-muted)' }} />
                </button>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
                <p style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', padding: '8px 16px 4px' }}>
                    Menu
                </p>
                {navItems.map(({ id, label, icon: Icon, badge }) => {
                    const isActive = activeTab === id;
                    return (
                        <button
                            key={id}
                            onClick={() => onTabChange(id)}
                            style={{
                                width: '100%', height: 32, display: 'flex', alignItems: 'center', gap: 8,
                                padding: '0 16px', background: isActive ? 'var(--whisper)' : 'transparent',
                                border: 'none', borderLeft: isActive ? '2px solid var(--violet)' : '2px solid transparent',
                                cursor: 'pointer', fontSize: 13, fontWeight: isActive ? 500 : 400,
                                color: isActive ? 'var(--violet)' : 'var(--text-secondary)',
                                transition: 'background 0.1s, color 0.1s',
                                textAlign: 'left',
                            }}
                            onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--whisper)'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                            onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                        >
                            <Icon size={15} />
                            <span style={{ flex: 1 }}>{label}</span>
                            {badge && (
                                <span style={{
                                    background: '#ef4444', color: 'white', fontSize: 10, fontWeight: 600,
                                    padding: '1px 6px', borderRadius: 10, lineHeight: 1.4,
                                }}>
                                    {badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* User + Logout */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
                {adminUser && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <div style={{
                            width: 28, height: 28, borderRadius: 6, background: 'var(--violet)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                            <span style={{ color: 'white', fontSize: 11, fontWeight: 600 }}>
                                {adminUser.name?.charAt(0).toUpperCase() || 'A'}
                            </span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {adminUser.name || 'Admin'}
                            </p>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {adminUser.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                            </p>
                        </div>
                    </div>
                )}
                <button
                    onClick={onLogout}
                    className="btn-ghost"
                    style={{ width: '100%', gap: 6 }}
                >
                    <LogOut size={14} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;

import React from 'react';
import { X, UtensilsCrossed, Users, FileText, UserCircle, Clock } from 'lucide-react';

const getTypeStyle = (type) => {
    switch (type) {
        case 'ORDER': return { color: '#2563eb', bg: 'rgba(37,99,235,0.08)' };
        case 'TABLE': return { color: '#16a34a', bg: 'rgba(22,163,74,0.08)' };
        case 'MENU': return { color: '#d97706', bg: 'rgba(217,119,6,0.08)' };
        default: return { color: 'var(--violet)', bg: 'var(--whisper)' };
    }
};

const getIcon = (type) => {
    switch (type) {
        case 'ORDER': return <UtensilsCrossed size={14} />;
        case 'TABLE': return <Users size={14} />;
        case 'MENU': return <FileText size={14} />;
        case 'STAFF': return <UserCircle size={14} />;
        default: return <Clock size={14} />;
    }
};

const ActivityLog = ({ isOpen, onClose, activities = [] }) => {
    if (!isOpen) return null;

    return (
        <>
            <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(30,26,46,0.4)', zIndex: 50 }} />
            <div style={{
                position: 'fixed', inset: '0 0 0 auto', width: '100%', maxWidth: 400,
                background: 'var(--white)', borderLeft: '1px solid var(--border)',
                zIndex: 51, display: 'flex', flexDirection: 'column',
            }}>
                {/* Header */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Activity Log</h2>
                        <p className="section-label" style={{ marginTop: 2 }}>Full History ({activities.length})</p>
                    </div>
                    <button onClick={onClose} className="btn-ghost" style={{ padding: '0 8px', height: 28 }}>
                        <X size={14} />
                    </button>
                </div>

                {/* List */}
                <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
                    {activities.map((activity, index) => {
                        const s = getTypeStyle(activity.type);
                        return (
                            <div key={activity.id} style={{ position: 'relative', paddingLeft: 28, paddingBottom: index !== activities.length - 1 ? 16 : 0 }}>
                                {index !== activities.length - 1 && (
                                    <div style={{ position: 'absolute', left: 11, top: 24, bottom: 0, width: 1, background: 'var(--border)' }} />
                                )}
                                <div style={{
                                    position: 'absolute', left: 0, top: 2, width: 22, height: 22, borderRadius: '50%',
                                    background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    {getIcon(activity.type)}
                                </div>
                                <div className="card" style={{ padding: '10px 12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                        <span style={{ fontSize: 10, fontWeight: 500, padding: '1px 6px', borderRadius: 3, background: s.bg, color: s.color, textTransform: 'uppercase' }}>
                                            {activity.type}
                                        </span>
                                        <span className="meta-text">{activity.time}</span>
                                    </div>
                                    <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>{activity.message}</p>
                                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                                        {activity.table !== '-' && <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Table {activity.table} · </span>}
                                        {activity.meta}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                    <p className="meta-text">End of history</p>
                </div>
            </div>
        </>
    );
};

export default ActivityLog;

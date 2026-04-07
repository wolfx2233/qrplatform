import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Plus, Trash2, Loader2, RefreshCw, Store, ArrowUpRight, Download, CheckCircle2, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

const QR_BASE_URL = import.meta.env.VITE_API_BASE_URL || window.location.origin;

const TableManager = () => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newTableNumber, setNewTableNumber] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [needsSetup, setNeedsSetup] = useState(false);
    const [restaurantName, setRestaurantName] = useState('Restaurant');
    const [notification, setNotification] = useState(null);
    const [downloading, setDownloading] = useState({});

    const showToast = (msg) => { setNotification(msg); setTimeout(() => setNotification(null), 3000); };
    const isDownloading = (id) => !!downloading[id];
    const setTableDownloading = (id, val) => setDownloading(prev => ({ ...prev, [id]: val }));

    const fetchTables = async () => {
        try {
            setLoading(true);
            const { data } = await api.getTables();
            setTables(data || []);
        } catch (err) {
            if (err.status === 404 || err.status === 403) setNeedsSetup(true);
            else showToast('Failed to load tables');
        } finally { setLoading(false); }
    };

    useEffect(() => {
        fetchTables();
        api.getRestaurant().then(res => { const d = res?.data ?? res; if (d?.name) setRestaurantName(d.name); }).catch(() => {});
    }, []);

    const handleDeleteTable = async (id) => {
        if (!window.confirm('Delete this table?')) return;
        const t = tables.find(t => t.id === id);
        try {
            await api.deleteTable(id);
            setTables(prev => prev.filter(t => t.id !== id));
            if (t) showToast(`Table ${t.table_number} deleted`);
        } catch { alert('Failed to delete table'); }
    };

    const handleGenerateQR = async (id) => {
        try {
            const { data } = await api.generateQR(id);
            setTables(prev => prev.map(t => t.id === id ? { ...t, qr_code: data.token } : t));
        } catch { alert('Failed to generate QR code'); }
    };

    const handleAddTable = async (e) => {
        e.preventDefault();
        if (actionLoading || !newTableNumber.trim()) return;
        setActionLoading(true);
        try {
            const { data: newTable } = await api.addTable(newTableNumber);
            try {
                const { data: qrData } = await api.generateQR(newTable.id);
                newTable.qr_code = qrData.token;
            } catch { /* QR generation is non-fatal */ }
            setTables(prev => [...prev, newTable]);
            setShowAddModal(false);
            setNewTableNumber('');
            showToast(`Table ${newTableNumber} created`);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add table');
        } finally { setActionLoading(false); }
    };

    const handleDownloadQR = (tableId, tableNumber) => {
        setTableDownloading(tableId, true);
        const originalCanvas = document.getElementById(`qr-canvas-${tableId}`);
        if (!originalCanvas) { setTableDownloading(tableId, false); return; }

        const SCALE = 3, BASE_SIZE = 600, BASE_H = BASE_SIZE + 180;
        const canvas = document.createElement('canvas');
        canvas.width = BASE_SIZE * SCALE;
        canvas.height = BASE_H * SCALE;
        const ctx = canvas.getContext('2d');
        ctx.scale(SCALE, SCALE);

        const draw = () => {
            const W = BASE_SIZE, H = BASE_H;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = '#7E6EDC';
            ctx.fillRect(0, 0, W, 10);

            ctx.fillStyle = '#1E1A2E';
            ctx.textAlign = 'center';
            ctx.font = '700 36px "DM Sans", sans-serif';
            ctx.fillText(restaurantName.toUpperCase(), W / 2, 66);

            ctx.strokeStyle = '#C4B8F8';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(60, 82); ctx.lineTo(W - 60, 82); ctx.stroke();

            ctx.imageSmoothingEnabled = false;
            const QX = 60, QY = 98, QW = W - 120;
            ctx.drawImage(originalCanvas, QX, QY, QW, QW);

            ctx.fillStyle = '#7E6EDC';
            ctx.font = '700 52px "DM Sans", sans-serif';
            ctx.fillText(`TABLE ${tableNumber}`, W / 2, H - 52);

            ctx.fillStyle = '#9ca3af';
            ctx.font = '500 16px "DM Sans", sans-serif';
            ctx.fillText('SCAN TO ORDER', W / 2, H - 22);

            ctx.fillStyle = '#7E6EDC';
            ctx.fillRect(0, H - 8, W, 8);

            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png', 1.0);
            link.download = `${restaurantName}_Table_${tableNumber}_QR.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTableDownloading(tableId, false);
            showToast(`Downloaded QR for Table ${tableNumber}`);
        };

        document.fonts.ready.then(draw).catch(draw);
    };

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
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Floor Plan Unavailable</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, marginBottom: 16 }}>
                Create your restaurant profile before mapping tables.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--violet)', background: 'var(--whisper)', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)' }}>
                <ArrowUpRight size={14} /> Go to Settings
            </div>
        </div>
    );

    return (
        <div style={{ maxWidth: 900 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Tables & QR Codes</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage tables and download QR codes</p>
                </div>
                <button className="btn-primary" onClick={() => setShowAddModal(true)} style={{ gap: 6 }}>
                    <Plus size={14} /> Add Table
                </button>
            </div>

            {/* Toast */}
            {notification && (
                <div style={{
                    position: 'fixed', top: 16, right: 16, zIndex: 200,
                    background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 8,
                    padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8,
                    boxShadow: '0 4px 16px rgba(30,26,46,0.08)',
                }}>
                    <CheckCircle2 size={14} style={{ color: '#16a34a' }} />
                    <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{notification}</span>
                </div>
            )}

            {/* Table grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {tables.map(table => (
                    <div key={table.id} className="card" style={{ padding: 14, position: 'relative' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                            <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Table {table.table_number}</h3>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: table.qr_code ? 'var(--violet)' : 'var(--border)' }} />
                        </div>

                        <div style={{ padding: '6px 10px', background: 'var(--whisper)', borderRadius: 6, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>QR Status</span>
                            <span style={{ fontSize: 11, fontWeight: 500, color: table.qr_code ? 'var(--violet)' : '#d97706' }}>
                                {table.qr_code ? 'Active' : 'Pending'}
                            </span>
                        </div>

                        {table.qr_code && (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px', background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 6, marginBottom: 10 }}>
                                <QRCodeCanvas
                                    id={`qr-canvas-${table.id}`}
                                    value={`${QR_BASE_URL}/?token=${table.qr_code}`}
                                    size={110}
                                    bgColor="#ffffff"
                                    fgColor="#000000"
                                    level="H"
                                    includeMargin={true}
                                />
                            </div>
                        )}

                        {!table.qr_code && (
                            <button
                                onClick={() => handleGenerateQR(table.id)}
                                className="btn-ghost"
                                style={{ width: '100%', marginBottom: 6, gap: 6 }}
                            >
                                <RefreshCw size={13} className="animate-spin" /> Generating...
                            </button>
                        )}

                        {table.qr_code && (
                            <button
                                onClick={() => handleDownloadQR(table.id, table.table_number)}
                                disabled={isDownloading(table.id)}
                                className="btn-primary"
                                style={{ width: '100%', gap: 6 }}
                            >
                                {isDownloading(table.id) ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                                Download QR
                            </button>
                        )}

                        <button
                            onClick={() => handleDeleteTable(table.id)}
                            style={{
                                position: 'absolute', top: 10, right: 10, background: 'none', border: 'none',
                                cursor: 'pointer', padding: 4, display: 'flex', opacity: 0, transition: 'opacity 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = 1}
                            onMouseLeave={e => e.currentTarget.style.opacity = 0}
                            className="group-hover:opacity-100"
                        >
                            <Trash2 size={13} style={{ color: '#dc2626' }} />
                        </button>
                    </div>
                ))}
            </div>

            {tables.length === 0 && (
                <div style={{ padding: '48px 16px', textAlign: 'center', background: 'var(--white)', border: '1px dashed var(--border)', borderRadius: 8 }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: '0 0 4px' }}>No tables yet</p>
                    <p className="meta-text">Add your first table to get started.</p>
                </div>
            )}

            {/* Add modal */}
            {showAddModal && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div onClick={() => setShowAddModal(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(30,26,46,0.4)' }} />
                    <div className="card" style={{ position: 'relative', width: '100%', maxWidth: 360, padding: 24, zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Add New Table</h3>
                            <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
                                <X size={16} style={{ color: 'var(--text-muted)' }} />
                            </button>
                        </div>
                        <form onSubmit={handleAddTable}>
                            <div style={{ marginBottom: 16 }}>
                                <label className="section-label" style={{ marginBottom: 6 }}>Table Number</label>
                                <input
                                    type="text"
                                    value={newTableNumber}
                                    onChange={e => setNewTableNumber(e.target.value)}
                                    placeholder="e.g. 12 or A1"
                                    autoFocus
                                    style={{ width: '100%' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" onClick={() => setShowAddModal(false)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                                <button
                                    type="submit"
                                    disabled={actionLoading || !newTableNumber.trim()}
                                    className="btn-primary"
                                    style={{ flex: 1, gap: 6 }}
                                >
                                    {actionLoading ? <><Loader2 size={13} className="animate-spin" /> Creating...</> : 'Create Table'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TableManager;

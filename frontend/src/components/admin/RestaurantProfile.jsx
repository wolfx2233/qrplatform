import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import {
    Store, MapPin, Loader2, Calendar, ShieldCheck, Camera,
    AlertCircle, PhoneCall, ShieldAlert, CheckCircle2, Lock, Mail
} from 'lucide-react';

const SUPPORT_PHONE = '87653678903';
const SUPPORT_PHONE_DISPLAY = '+91 87653 67890';

const RestaurantProfile = () => {
    const [restaurant, setRestaurant] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [subLoaded, setSubLoaded] = useState(false);
    const [loading, setLoading] = useState(true);
    const [logoUploading, setLogoUploading] = useState(false);
    const [logoPreview, setLogoPreview] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Password reset state
    const [pwLoading, setPwLoading] = useState(false);
    const [pwMessage, setPwMessage] = useState({ type: '', text: '' });

    const fileInputRef = useRef(null);

    const showMsg = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: '', text: '' }), type === 'error' ? 5000 : 3000);
    };

    const showPwMsg = (type, text) => {
        setPwMessage({ type, text });
        setTimeout(() => setPwMessage({ type: '', text: '' }), type === 'error' ? 5000 : 4000);
    };

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await api.getRestaurant();
            const rest = res?.data ?? res?.restaurant ?? res;
            if (rest?.id) {
                setRestaurant(rest);
                setLogoPreview(rest.logo_url || null);
            }
        } catch (err) {
            if (!err.message?.includes('404')) showMsg('error', 'Failed to load profile. Please refresh.');
        }

        try {
            const subRes = await api.subscriptions.getHistory();
            let arr = Array.isArray(subRes) ? subRes : Array.isArray(subRes?.data) ? subRes.data : null;
            if (arr?.length > 0) {
                const now = new Date();
                setSubscription(
                    arr.find(s => s.status === 'ACTIVE' && new Date(s.ends_at) > now) || arr[0]
                );
            }
        } catch { /* non-fatal */ } finally {
            setSubLoaded(true);
            setLoading(false);
        }
    };

    useEffect(() => { fetchProfile(); }, []);

    // Auto-upload on file select
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Client-side size validation — no alert(), inline error only
        if (file.size > 2 * 1024 * 1024) {
            showMsg('error', 'Image must be less than 2MB.');
            e.target.value = '';
            return;
        }

        // Show preview immediately
        const reader = new FileReader();
        reader.onloadend = () => setLogoPreview(reader.result);
        reader.readAsDataURL(file);

        // Auto-upload via multipart/form-data
        setLogoUploading(true);
        try {
            const fd = new FormData();
            fd.append('logo', file);

            const res = await api.updateRestaurant(fd);
            const updated = res?.data ?? res?.restaurant ?? res;
            if (updated?.logo_url) setLogoPreview(updated.logo_url);
            showMsg('success', 'Logo updated successfully.');
            await fetchProfile();
        } catch (err) {
            showMsg('error', err.message || 'Failed to upload logo. Please try again.');
            setLogoPreview(restaurant?.logo_url || null);
        } finally {
            setLogoUploading(false);
            e.target.value = '';
        }
    };

    const handlePasswordResetRequest = async () => {
        if (!restaurant?.owner?.email && !restaurant?.email) {
            // Fallback: get email from localStorage
        }
        setPwLoading(true);
        try {
            // Get admin email from stored user
            const userStr = localStorage.getItem('admin_user');
            const user = userStr ? JSON.parse(userStr) : null;
            const email = user?.email;
            if (!email) { showPwMsg('error', 'Could not determine your email address.'); return; }

            await api.auth.requestPasswordReset(email);
            showPwMsg('success', 'Check your email for a reset link.');
        } catch (err) {
            showPwMsg('error', err.message || 'Failed to send reset link. Please try again.');
        } finally {
            setPwLoading(false);
        }
    };

    const daysLeft = subscription ? Math.max(0, Math.ceil((new Date(subscription.ends_at) - new Date()) / 86400000)) : 0;
    const isActive = subscription?.status === 'ACTIVE' && new Date(subscription.ends_at) > new Date();
    const isExpiringSoon = isActive && daysLeft <= 30 && daysLeft > 0;

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--violet)' }} />
        </div>
    );

    return (
        <div style={{ maxWidth: 560 }}>
            <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Venue Settings</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage your restaurant identity and subscription.</p>
            </div>

            {/* Subscription card */}
            {subLoaded && (
                <div style={{
                    padding: '12px 16px', borderRadius: 8, border: '1px solid',
                    borderColor: isActive && !isExpiringSoon ? 'rgba(22,163,74,0.2)' : isExpiringSoon ? 'rgba(217,119,6,0.2)' : 'rgba(220,38,38,0.2)',
                    background: isActive && !isExpiringSoon ? 'rgba(22,163,74,0.05)' : isExpiringSoon ? 'rgba(217,119,6,0.05)' : 'rgba(220,38,38,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20,
                }}>
                    {subscription ? (
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <ShieldCheck size={16} style={{ color: isActive && !isExpiringSoon ? '#16a34a' : isExpiringSoon ? '#d97706' : '#dc2626', flexShrink: 0 }} />
                                <div>
                                    <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                                        {subscription.plan || 'Standard'} Plan
                                    </p>
                                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Calendar size={10} />
                                        {isActive
                                            ? `Valid until ${new Date(subscription.ends_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                            : `Expired on ${new Date(subscription.ends_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                                    </p>
                                    {!isActive && (
                                        <a href={`tel:${SUPPORT_PHONE}`} style={{ fontSize: 11, color: '#dc2626', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 3, marginTop: 3 }}>
                                            <PhoneCall size={10} /> Call {SUPPORT_PHONE_DISPLAY} to renew
                                        </a>
                                    )}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: isActive && !isExpiringSoon ? '#16a34a' : isExpiringSoon ? '#d97706' : '#dc2626' }}>{daysLeft}</p>
                                <p className="meta-text">days left</p>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <ShieldAlert size={16} style={{ color: '#dc2626', flexShrink: 0 }} />
                                <div>
                                    <p style={{ fontSize: 13, fontWeight: 500, color: '#dc2626', margin: 0 }}>No Active Subscription</p>
                                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0' }}>Contact us to activate your plan.</p>
                                </div>
                            </div>
                            <a href={`tel:${SUPPORT_PHONE}`} className="btn-primary" style={{ fontSize: 12, gap: 5, textDecoration: 'none' }}>
                                <PhoneCall size={12} /> Call Now
                            </a>
                        </div>
                    )}
                </div>
            )}

            {/* Logo upload */}
            <div className="card" style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 14px' }}>Restaurant Logo</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                        onClick={() => !logoUploading && fileInputRef.current?.click()}
                        style={{ position: 'relative', cursor: logoUploading ? 'wait' : 'pointer', flexShrink: 0 }}
                    >
                        <div style={{
                            width: 64, height: 64, borderRadius: 8, border: '1px dashed var(--border)',
                            overflow: 'hidden', background: 'var(--whisper)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            {logoUploading
                                ? <Loader2 size={20} className="animate-spin" style={{ color: 'var(--violet)' }} />
                                : logoPreview
                                    ? <img src={logoPreview} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    : <Store size={24} style={{ color: 'var(--border)' }} />
                            }
                        </div>
                        {!logoUploading && (
                            <div style={{
                                position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: '50%',
                                background: 'var(--white)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Camera size={11} style={{ color: 'var(--violet)' }} />
                            </div>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                        />
                    </div>
                    <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                            {restaurant?.name || 'Restaurant Logo'}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                            Click to upload (JPEG, PNG, WebP — max 2MB)
                        </p>
                        {logoUploading && (
                            <p style={{ fontSize: 11, color: 'var(--violet)', margin: '4px 0 0' }}>Uploading...</p>
                        )}
                    </div>
                </div>

                {message.text && (
                    <div style={{
                        padding: '10px 12px', borderRadius: 6, marginTop: 14, fontSize: 13, fontWeight: 500,
                        display: 'flex', alignItems: 'center', gap: 8,
                        background: message.type === 'error' ? 'rgba(220,38,38,0.06)' : 'rgba(22,163,74,0.06)',
                        border: `1px solid ${message.type === 'error' ? 'rgba(220,38,38,0.2)' : 'rgba(22,163,74,0.2)'}`,
                        color: message.type === 'error' ? '#dc2626' : '#16a34a',
                    }}>
                        {message.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                        {message.text}
                    </div>
                )}
            </div>

            {/* Read-only restaurant info panel */}
            <div className="card" style={{ marginBottom: 16, background: 'var(--whisper)', cursor: 'default' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
                    Restaurant Details — Managed by HotelM
                </p>

                <div style={{ marginBottom: 12 }}>
                    <label className="section-label">Restaurant Name</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border)' }}>
                        <Store size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{restaurant?.name || '—'}</span>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>Managed by HotelM</p>
                </div>

                <div style={{ marginBottom: 12 }}>
                    <label className="section-label">Address</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border)' }}>
                        <MapPin size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{restaurant?.address || '—'}</span>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>Managed by HotelM</p>
                </div>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 120 }}>
                        <label className="section-label">Status</label>
                        <div style={{ padding: '6px 10px', background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span style={{
                                width: 7, height: 7, borderRadius: '50%',
                                background: restaurant?.status === 'ACTIVE' ? '#16a34a' : restaurant?.status === 'PENDING' ? '#d97706' : '#dc2626'
                            }} />
                            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{restaurant?.status || '—'}</span>
                        </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 120 }}>
                        <label className="section-label">Created</label>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                            {restaurant?.created_at ? new Date(restaurant.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Change Password */}
            <div className="card">
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px' }}>Change Password</p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                    We'll send a password reset link to your registered email address.
                </p>

                {pwMessage.text && (
                    <div style={{
                        padding: '10px 12px', borderRadius: 6, marginBottom: 12, fontSize: 13, fontWeight: 500,
                        display: 'flex', alignItems: 'center', gap: 8,
                        background: pwMessage.type === 'error' ? 'rgba(220,38,38,0.06)' : 'rgba(22,163,74,0.06)',
                        border: `1px solid ${pwMessage.type === 'error' ? 'rgba(220,38,38,0.2)' : 'rgba(22,163,74,0.2)'}`,
                        color: pwMessage.type === 'error' ? '#dc2626' : '#16a34a',
                    }}>
                        {pwMessage.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                        {pwMessage.text}
                    </div>
                )}

                <button
                    onClick={handlePasswordResetRequest}
                    disabled={pwLoading}
                    className="btn-primary"
                    style={{ gap: 6 }}
                >
                    {pwLoading
                        ? <><Loader2 size={14} className="animate-spin" /> Sending...</>
                        : <><Mail size={14} /> Send password reset link</>
                    }
                </button>
            </div>
        </div>
    );
};

export default RestaurantProfile;

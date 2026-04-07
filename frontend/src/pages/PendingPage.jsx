import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneCall, Mail, LogOut, Clock, ShieldAlert } from 'lucide-react';
import { logout } from '../utils/auth';
import { api } from '../services/api';

const SUPPORT_PHONE = '87653678903';
const SUPPORT_PHONE_DISPLAY = '+91 87653 67890';
const SUPPORT_EMAIL = 'support@hotelm.in';
const POLL_INTERVAL = 60000; // 60s

const PendingPage = ({ state = 'no_restaurant', adminUser }) => {
    const navigate = useNavigate();
    const intervalRef = useRef(null);

    const isNoRestaurant = state === 'no_restaurant';

    useEffect(() => {
        // Poll every 60s — redirect when restaurant becomes active with subscription
        const poll = async () => {
            try {
                const res = await api.getRestaurant();
                const restaurant = res?.data ?? res?.restaurant ?? res;
                if (!restaurant?.id) return;

                // Restaurant exists — check subscription
                const subRes = await api.subscriptions.getHistory();
                let arr = Array.isArray(subRes) ? subRes : Array.isArray(subRes?.data) ? subRes.data : null;
                const now = new Date();
                const hasActive = arr?.some(s =>
                    s.status === 'ACTIVE' && s.ends_at && new Date(s.ends_at) > now
                );
                if (hasActive) {
                    clearInterval(intervalRef.current);
                    navigate('/dashboard', { replace: true });
                }
            } catch { /* keep polling */ }
        };

        intervalRef.current = setInterval(poll, POLL_INTERVAL);
        return () => clearInterval(intervalRef.current);
    }, [navigate]);

    const steps = [
        { label: 'Account Created', done: true },
        { label: 'Under Review', done: !isNoRestaurant },
        { label: 'Approved & Active', done: false },
    ];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: "'DM Sans', sans-serif" }}>

            {/* Card */}
            <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32 }}>

                {/* Brand */}
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                        <span style={{ color: 'white', fontSize: 18, fontWeight: 700 }}>H</span>
                    </div>
                    <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>HotelM</h1>
                </div>

                {/* Status icon */}
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--whisper)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                        {isNoRestaurant
                            ? <Clock size={22} style={{ color: 'var(--violet)' }} />
                            : <ShieldAlert size={22} style={{ color: '#d97706' }} />
                        }
                    </div>
                    <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px' }}>
                        {isNoRestaurant ? 'Your account is under review' : 'Your subscription is inactive. Please contact us to activate your plan.'}
                    </h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                        {isNoRestaurant
                            ? 'Our team is setting up your restaurant. You\'ll be notified once it\'s ready.'
                            : 'Please contact us to activate your plan and get full access to your dashboard.'
                        }
                    </p>
                </div>

                {/* Status tracker */}
                <div style={{ marginBottom: 24 }}>
                    {steps.map((step, i) => (
                        <div key={step.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: i < steps.length - 1 ? 0 : 0 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{
                                    width: 20, height: 20, borderRadius: '50%', border: '1px solid',
                                    borderColor: step.done ? 'var(--violet)' : 'var(--border)',
                                    background: step.done ? 'var(--violet)' : 'var(--white)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                }}>
                                    {step.done && <span style={{ color: 'white', fontSize: 10, fontWeight: 700 }}>✓</span>}
                                </div>
                                {i < steps.length - 1 && (
                                    <div style={{ width: 1, height: 20, background: step.done ? 'var(--violet)' : 'var(--border)', margin: '2px 0' }} />
                                )}
                            </div>
                            <p style={{ fontSize: 13, fontWeight: step.done ? 500 : 400, color: step.done ? 'var(--text-primary)' : 'var(--text-muted)', margin: 0, paddingBottom: i < steps.length - 1 ? 20 : 0 }}>
                                {step.label}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Contact card */}
                <div style={{ background: 'var(--whisper)', border: '1px solid var(--border)', borderRadius: 8, padding: '14px 16px', marginBottom: 20 }}>
                    <p className="section-label" style={{ marginBottom: 10 }}>Contact Support</p>
                    <a
                        href={`tel:${SUPPORT_PHONE}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-primary)', textDecoration: 'none', marginBottom: 8 }}
                    >
                        <PhoneCall size={14} style={{ color: 'var(--violet)', flexShrink: 0 }} />
                        {SUPPORT_PHONE_DISPLAY}
                    </a>
                    <a
                        href={`mailto:${SUPPORT_EMAIL}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-primary)', textDecoration: 'none' }}
                    >
                        <Mail size={14} style={{ color: 'var(--violet)', flexShrink: 0 }} />
                        {SUPPORT_EMAIL}
                    </a>
                </div>

                <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 16 }}>
                    This page checks automatically every minute.
                </p>

                {/* Logout */}
                <button
                    onClick={() => logout(navigate)}
                    className="btn-ghost"
                    style={{ width: '100%', gap: 6 }}
                >
                    <LogOut size={14} /> Sign Out
                </button>
            </div>

            {adminUser && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 16 }}>
                    Signed in as {adminUser.email || adminUser.name}
                </p>
            )}
        </div>
    );
};

export default PendingPage;

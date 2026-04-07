import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!token) { setError('Invalid or missing reset token.'); return; }
        if (formData.newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
        if (formData.newPassword !== formData.confirmPassword) { setError('Passwords do not match.'); return; }

        setLoading(true);
        try {
            await api.auth.resetPassword(token, formData.newPassword);
            setSuccess(true);
            setTimeout(() => navigate('/login', { replace: true }), 2500);
        } catch (err) {
            setError(err.message || 'Failed to reset password. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
            <div className="w-full max-w-md bg-white border border-(--border) rounded-lg p-8">
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-1">
                        <ShieldCheck size={20} className="text-(--violet)" />
                        <h1 style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.3px', margin: 0 }}>
                            Reset Password
                        </h1>
                    </div>
                    <p className="text-[13px] text-(--text-secondary)">Enter your new password below.</p>
                </div>

                {success ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '24px 0' }}>
                        <CheckCircle2 size={40} style={{ color: '#16a34a' }} />
                        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', textAlign: 'center' }}>
                            Password updated. Redirecting to login...
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="section-label">New Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock size={16} className="text-(--text-muted)" />
                                </div>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    className="w-full pl-10"
                                    placeholder="Min. 6 characters"
                                    disabled={loading}
                                    style={{ height: '36px', paddingLeft: '40px' }}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="section-label">Confirm Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock size={16} className="text-(--text-muted)" />
                                </div>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="w-full pl-10"
                                    placeholder="Repeat password"
                                    disabled={loading}
                                    style={{ height: '36px', paddingLeft: '40px' }}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-[13px]">
                                <AlertCircle size={14} />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full"
                        >
                            {loading ? 'Updating...' : 'Set New Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;

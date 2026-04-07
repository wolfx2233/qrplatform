import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { verifyAdminTokenCached } from '../utils/auth';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const getPostLoginRedirect = () => {
    const stored = sessionStorage.getItem('post_login_redirect');
    sessionStorage.removeItem('post_login_redirect');
    return stored || location.state?.from?.pathname || '/dashboard';
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const userStr = localStorage.getItem('admin_user');
    if (token && userStr) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const finishLogin = async () => {
    const user = await verifyAdminTokenCached({ force: true });
    const role = user?.role || user?.data?.role || user?.user?.role;
    if (!role || !['SUPER_ADMIN', 'RESTAURANT_ADMIN'].includes(role)) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      throw new Error('Login failed. Please try again.');
    }
    navigate(getPostLoginRedirect(), { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.auth.login(formData.email, formData.password);
      const token = response?.data?.token || response?.token;
      const user = response?.data?.user || response?.user;

      if (!token || !user) throw new Error('Login failed. Please try again.');

      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(user));
      await finishLogin();
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setGoogleLoading(true);
    try {
      const token = tokenResponse?.data?.token || tokenResponse?.token;
      const user = tokenResponse?.data?.user || tokenResponse?.user;

      if (!token || !user) throw new Error('Login failed. Please try again.');

      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(user));
      await finishLogin();
    } catch (err) {
      console.error('Google login error:', err);
      setError('Login failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-md bg-white border border-(--border) rounded-lg p-8">
        {/* Header */}
        <div className="mb-8">
          <div className='flex items-center gap-2 mb-1'>
            <ShieldCheck size={20} className="text-(--violet)" />
            <h1 className="text-lg font-semibold text-(--text-primary) mb-1" style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-0.3px' }}>
              Login
            </h1>
          </div>
          <p className="text-[13px] text-(--text-secondary)">
            Sign in to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="section-label">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={16} className="text-(--text-muted)" />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10"
                placeholder="admin@example.com"
                disabled={loading || googleLoading}
                style={{ height: '36px', paddingLeft: '40px' }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="section-label">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={16} className="text-(--text-muted)" />
              </div>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10"
                placeholder="••••••••"
                disabled={loading || googleLoading}
                style={{ height: '36px', paddingLeft: '40px' }}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-[13px]">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="btn-primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* No self-signup — accounts are created by Super Admin */}
      </div>
    </div>
  );
};

export default LoginPage;


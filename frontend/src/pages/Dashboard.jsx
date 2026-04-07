import React, { Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import PendingPage from './PendingPage';
import { logout, verifyAdminTokenCached } from '../utils/auth';
import { api } from '../services/api';
import { Loader2 } from 'lucide-react';

const SuperAdminDashboard = React.lazy(() => import('../components/superadmin/SuperAdminDashboard'));

const Spinner = () => (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <Loader2 size={28} className="animate-spin" style={{ color: 'var(--violet)' }} />
    </div>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [pendingState, setPendingState] = useState(null); // null | 'no_restaurant' | 'no_subscription'

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const user = await verifyAdminTokenCached();
                if (!mounted) return;

                const role = user?.role || user?.data?.role || user?.user?.role;
                if (!user || !role || !['SUPER_ADMIN', 'RESTAURANT_ADMIN'].includes(role)) {
                    logout(navigate);
                    return;
                }

                setAdminUser(user);

                // Only check restaurant/subscription for RESTAURANT_ADMIN
                if (role === 'RESTAURANT_ADMIN') {
                    try {
                        const res = await api.getRestaurant();
                        const restaurant = res?.data ?? res?.restaurant ?? res;

                        if (!restaurant?.id) {
                            setPendingState('no_restaurant');
                            return;
                        }

                        // Check subscription — active means status=ACTIVE and ends_at in the future
                        try {
                            const subRes = await api.subscriptions.getHistory();
                            let arr = Array.isArray(subRes) ? subRes : Array.isArray(subRes?.data) ? subRes.data : null;
                            const now = new Date();
                            const hasActive = arr?.some(s =>
                                s.status === 'ACTIVE' && s.ends_at && new Date(s.ends_at) > now
                            );
                            if (!hasActive) {
                                setPendingState('no_subscription');
                            }
                        } catch {
                            // If subscription check fails, allow access (non-fatal)
                        }
                    } catch (err) {
                        if (err?.status === 404 || err?.message?.includes('404')) {
                            setPendingState('no_restaurant');
                        }
                        // Other errors: allow access, let individual pages handle it
                    }
                }
            } catch (err) {
                console.error('Dashboard verification failed:', err);
                logout(navigate);
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, [navigate]);

    if (loading) return <Spinner />;
    if (!adminUser) return null;

    // Show pending page for restaurant admins without restaurant or subscription
    if (pendingState) {
        return <PendingPage state={pendingState} adminUser={adminUser} />;
    }

    if (adminUser.role === 'SUPER_ADMIN') {
        return (
            <Suspense fallback={<Spinner />}>
                <SuperAdminDashboard adminUser={adminUser} />
            </Suspense>
        );
    }

    return <AdminDashboard adminUser={adminUser} />;
};

export default Dashboard;

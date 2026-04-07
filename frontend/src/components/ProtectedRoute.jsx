import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { verifyAdminTokenCached } from '../utils/auth';

const ProtectedRoute = ({ children, allowedRoles = [], redirectPath = '/login' }) => {
  const location = useLocation();
  const [status, setStatus] = useState({ loading: true, ok: false });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        sessionStorage.setItem('post_login_redirect', location.pathname + location.search);
        if (mounted) setStatus({ loading: false, ok: false });
        return;
      }

      try {
        const user = await verifyAdminTokenCached();
        const actualRole = user?.role || user?.data?.role || user?.user?.role;

        if (!user || !actualRole) {
          sessionStorage.setItem('post_login_redirect', location.pathname + location.search);
          if (mounted) setStatus({ loading: false, ok: false });
          return;
        }

        if (allowedRoles.length > 0 && !allowedRoles.includes(actualRole)) {
          sessionStorage.setItem('post_login_redirect', location.pathname + location.search);
          if (mounted) setStatus({ loading: false, ok: false });
          return;
        }

        if (mounted) setStatus({ loading: false, ok: true });
      } catch (err) {
        console.error('ProtectedRoute verification failed:', err);
        sessionStorage.setItem('post_login_redirect', location.pathname + location.search);
        if (mounted) setStatus({ loading: false, ok: false });
      }
    })();

    return () => { mounted = false; };
  }, [allowedRoles, location.pathname, location.search]);

  if (status.loading) return null;
  if (!status.ok) return <Navigate to={redirectPath} state={{ from: location }} replace />;
  return children;
};

export default ProtectedRoute;
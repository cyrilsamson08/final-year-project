// ============================================
// Auth Layout — wraps login/register pages
// ============================================
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';

export default function AuthLayout() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    // Redirect authenticated users to dashboard
    if (isAuthenticated) {
        return <Navigate to="/app/dashboard" replace />;
    }

    return <Outlet />;
}

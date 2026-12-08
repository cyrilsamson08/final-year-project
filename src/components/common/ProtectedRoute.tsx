// ============================================
// Protected Route Component — Authentication & Role Guard (RBAC)
// ============================================
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import { Spin, Result, Button } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import type { UserRole } from '@app-types/index';
import { hasAnyRole } from '@utils/roles';

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, isAuthenticated, isLoading } = useAuthStore();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0b1120]">
                <div className="flex flex-col items-center gap-3">
                    <Spin size="large" />
                    <span className="text-slate-500 font-mono text-xs tracking-wider uppercase">
                        Authenticating Session...
                    </span>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role-based permission check
    if (allowedRoles && allowedRoles.length > 0) {
        const hasPermission = hasAnyRole(user, allowedRoles);
        if (!hasPermission) {
            return (
                <div className="min-h-[80vh] flex items-center justify-center p-6">
                    <Result
                        status="403"
                        icon={<LockOutlined className="text-red-500 text-6xl" />}
                        title="403 — Access Restricted"
                        subTitle={`Your current role (${String(user.role).toUpperCase()}) does not have administrative clearance to access this portal.`}
                        extra={
                            <Button type="primary" onClick={() => window.location.assign('/app/dashboard')}>
                                Return to Dashboard
                            </Button>
                        }
                    />
                </div>
            );
        }
    }

    return <>{children}</>;
}

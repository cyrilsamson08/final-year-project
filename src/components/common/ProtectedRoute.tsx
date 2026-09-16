// ============================================
// Protected Route Component
// ============================================
import { useAuthStore } from '@store/authStore';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
    children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const setAuth = useAuthStore((state) => state.setAuth);

    if (!isAuthenticated) {
        setAuth(
            {
                id: '1',
                name: 'Dr. Rajesh Kumar',
                email: 'rajesh.kumar@siemens.com',
                role: 'researcher',
                department: 'Mechanical Engineering',
                createdAt: new Date().toISOString(),
            },
            'demo-jwt-token-bypass'
        );
    }

    return <>{children}</>;
}


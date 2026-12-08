// ============================================
// User Roles & Access Control Utilities
// ============================================
import type { User, UserRole } from '@app-types/index';

export const ROLES = {
    ADMIN: 'ADMIN',
    PROJECT_MANAGER: 'PROJECT_MANAGER',
    ENGINEER: 'ENGINEER',
    RESEARCHER: 'RESEARCHER',
    VIEWER: 'VIEWER',
} as const;

export function normalizeRole(role?: string | null): UserRole {
    if (!role) return 'RESEARCHER';
    const upper = role.toUpperCase().replace(/[- ]/g, '_');
    if (upper === 'ADMIN') return 'ADMIN';
    if (upper === 'PROJECT_MANAGER') return 'PROJECT_MANAGER';
    if (upper === 'ENGINEER' || upper === 'LEAD_ENGINEER' || upper === 'CAD_SPECIALIST' || upper === 'QC_INSPECTOR') return 'ENGINEER';
    if (upper === 'VIEWER') return 'VIEWER';
    return 'RESEARCHER';
}

export function hasRole(user: User | null | undefined, role: UserRole): boolean {
    if (!user || !user.role) return false;
    return normalizeRole(user.role) === role;
}

export function hasAnyRole(user: User | null | undefined, roles: UserRole[]): boolean {
    if (!user || !user.role) return false;
    const current = normalizeRole(user.role);
    return roles.includes(current);
}

export function isAdmin(user: User | null | undefined): boolean {
    return hasRole(user, 'ADMIN');
}

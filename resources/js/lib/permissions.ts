import type { AdminUser, Permission } from '@/types/api';

export const ALL_PERMISSIONS: readonly Permission[] = [
    'dashboard', 'products', 'categories', 'orders', 'reviews', 'users', 'settings',
];

export function can(user: AdminUser | null, permission: Permission): boolean {
    if (!user || !user.active) return false;
    if (user.role === 'owner') return true;
    return user.permissions.includes(permission);
}
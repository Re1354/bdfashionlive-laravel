<?php

namespace App\Support;

use App\Models\AdminUser;

class Permissions
{
    public const ALL = ['dashboard', 'products', 'categories', 'orders', 'reviews', 'users', 'settings'];

    public static function can(?AdminUser $user, string $permission): bool
    {
        if (! $user || ! $user->active) {
            return false;
        }
        if ($user->role === 'owner') {
            return true;
        }
        return in_array($permission, $user->permissionsArray(), true);
    }

    public static function sanitize(array $permissions): array
    {
        return array_values(array_intersect(self::ALL, $permissions));
    }
}
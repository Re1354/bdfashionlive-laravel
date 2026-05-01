<?php

namespace App\Http\Middleware;

use App\Support\Permissions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequirePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $admin = $request->attributes->get('admin');
        if (! Permissions::can($admin, $permission)) {
            return response()->json(['error' => 'Permission denied'], 403);
        }
        return $next($request);
    }
}
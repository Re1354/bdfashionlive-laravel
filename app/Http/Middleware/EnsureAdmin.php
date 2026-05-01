<?php

namespace App\Http\Middleware;

use App\Models\AdminSession;
use App\Models\AdminUser;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    private function unauthenticated(Request $request, string $message, int $status = 401): Response
    {
        if ($request->is('api/*') || $request->expectsJson()) {
            return response()->json(['error' => $message], $status);
        }

        if ($request->header('X-Inertia')) {
            return Inertia::location('/admin/login');
        }

        return redirect('/admin/login');
    }

    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        $token = $_COOKIE['admin_session'] ?? null;
        if (! $token) {
            return $this->unauthenticated($request, 'Unauthenticated', 401);
        }

        $session = AdminSession::with('user')->where('token', $token)->first();
        if (! $session || $session->expiresAt->isPast()) {
            return $this->unauthenticated($request, 'Session expired', 401);
        }

        $user = $session->user;
        if (! $user || ! $user->active) {
            return $this->unauthenticated($request, 'Account disabled', 401);
        }

        if ($permission !== null && $user->role !== 'owner') {
            $perms = $user->permissionsArray();
            if (! in_array($permission, $perms, true)) {
                if ($request->is('api/*') || $request->expectsJson()) {
                    return response()->json(['error' => 'Forbidden'], 403);
                }
                abort(403, 'Forbidden');
            }
        }

        $request->attributes->set('admin', $user);
        return $next($request);
    }
}
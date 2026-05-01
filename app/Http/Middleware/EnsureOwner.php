<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOwner
{
    public function handle(Request $request, Closure $next): Response
    {
        $admin = $request->attributes->get('admin');
        if (! $admin || $admin->role !== 'owner') {
            return response()->json(['error' => 'Owner access required'], 403);
        }
        return $next($request);
    }
}
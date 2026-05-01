<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminSession;
use App\Models\AdminUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    private const COOKIE = 'admin_session';
    private const TTL_DAYS = 14;

    public function login(Request $request): JsonResponse
    {
        $email = trim((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        if ($email === '' || $password === '') {
            return response()->json(['error' => 'Email and password are required.'], 400);
        }

        $user = AdminUser::where('email', $email)->first();
        if (! $user || ! $user->active || ! Hash::check($password, $user->passwordHash)) {
            return response()->json(['error' => 'Invalid credentials.'], 401);
        }

        $token = bin2hex(random_bytes(32));
        AdminSession::create([
            'token' => $token,
            'userId' => $user->id,
            'expiresAt' => now()->addDays(self::TTL_DAYS),
        ]);

        return response()->json([
            'message' => 'ok',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'permissions' => $user->permissionsArray(),
                'active' => $user->active,
            ],
        ])->withCookie(Cookie::make(
            self::COOKIE, $token,
            self::TTL_DAYS * 24 * 60,
            '/', null, false, true, false, 'lax',
        ));
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->cookie(self::COOKIE);
        if ($token) {
            AdminSession::where('token', $token)->delete();
        }
        return response()->json(['ok' => true])
            ->withCookie(Cookie::forget(self::COOKIE));
    }

    public function me(Request $request): JsonResponse
    {
        /** @var AdminUser $admin */
        $admin = $request->attributes->get('admin');
        return response()->json([
            'user' => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'phone' => $admin->phone,
                'role' => $admin->role,
                'permissions' => $admin->permissionsArray(),
                'active' => $admin->active,
            ],
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        /** @var AdminUser $admin */
        $admin = $request->attributes->get('admin');

        $current = (string) $request->input('currentPassword', '');
        $next = (string) $request->input('newPassword', '');

        if (strlen($next) < 6) {
            return response()->json(['error' => 'Password must be at least 6 characters.'], 400);
        }
        if (! Hash::check($current, $admin->passwordHash)) {
            return response()->json(['error' => 'Current password is incorrect.'], 400);
        }

        $admin->passwordHash = Hash::make($next);
        $admin->save();

        return response()->json(['ok' => true]);
    }
}
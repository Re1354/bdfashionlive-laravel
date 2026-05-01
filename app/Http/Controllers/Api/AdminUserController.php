<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminUserController extends Controller
{
    private const SAFE = ['id', 'name', 'email', 'phone', 'role', 'permissions', 'active', 'createdAt'];

    public function index(): JsonResponse
    {
        $users = AdminUser::orderBy('createdAt', 'asc')
            ->get(self::SAFE);
        return response()->json(['users' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        $name = trim((string) $request->input('name', ''));
        $email = strtolower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        if ($name === '' || $email === '' || $password === '') {
            return response()->json(['error' => 'Name, email, password required'], 400);
        }
        if (strlen($password) < 6) {
            return response()->json(['error' => 'Password must be 6+ characters'], 400);
        }
        if (AdminUser::where('email', $email)->exists()) {
            return response()->json(['error' => 'Email already used'], 409);
        }

        $role = $request->input('role') === 'owner' ? 'owner' : 'manager';
        $permissions = Permissions::sanitize((array) $request->input('permissions', []));

        $user = AdminUser::create([
            'name' => $name,
            'email' => $email,
            'phone' => $request->input('phone') ? trim((string) $request->input('phone')) : null,
            'passwordHash' => Hash::make($password),
            'role' => $role,
            'permissions' => json_encode($permissions),
            'active' => $request->input('active', true) === false ? false : true,
        ]);

        return response()->json(['user' => $user->only(self::SAFE)], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        /** @var AdminUser $admin */
        $admin = $request->attributes->get('admin');
        $target = AdminUser::find($id);
        if (! $target) return response()->json(['error' => 'Not found'], 404);

        if ($request->has('name')) {
            $target->name = trim((string) $request->input('name'));
        }
        if ($request->has('email')) {
            $email = strtolower(trim((string) $request->input('email')));
            if ($email !== $target->email && AdminUser::where('email', $email)->exists()) {
                return response()->json(['error' => 'Email already used'], 409);
            }
            $target->email = $email;
        }
        if ($request->has('phone')) {
            $phone = $request->input('phone');
            $target->phone = $phone ? trim((string) $phone) : null;
        }
        if ($request->has('role')) {
            $newRole = $request->input('role') === 'owner' ? 'owner' : 'manager';
            if ($target->id === $admin->id && $newRole !== 'owner') {
                return response()->json(['error' => 'Cannot demote yourself'], 400);
            }
            $target->role = $newRole;
        }
        if ($request->has('permissions')) {
            $target->permissions = json_encode(Permissions::sanitize((array) $request->input('permissions')));
        }
        if ($request->has('active')) {
            $active = (bool) $request->input('active');
            if ($target->id === $admin->id && $active === false) {
                return response()->json(['error' => 'Cannot deactivate yourself'], 400);
            }
            $target->active = $active;
        }
        if ($request->filled('password')) {
            $pw = (string) $request->input('password');
            if (strlen($pw) < 6) {
                return response()->json(['error' => 'Password must be 6+ characters'], 400);
            }
            $target->passwordHash = Hash::make($pw);
        }

        $target->save();
        return response()->json(['user' => $target->only(self::SAFE)]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        /** @var AdminUser $admin */
        $admin = $request->attributes->get('admin');
        if ($id === $admin->id) {
            return response()->json(['error' => 'Cannot delete yourself'], 400);
        }
        $target = AdminUser::find($id);
        if ($target) $target->delete();
        return response()->json(['ok' => true]);
    }
}
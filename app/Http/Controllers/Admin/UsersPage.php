<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UsersPage extends Controller
{
    public function __invoke(Request $request)
    {
        $users = AdminUser::orderBy('createdAt', 'asc')->get(['id', 'name', 'email', 'phone', 'role', 'permissions', 'active', 'createdAt']);
        return Inertia::render('admin/UsersPage', [
            'users' => $users,
        ]);
    }
}
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LoginPage extends Controller
{
    public function __invoke(Request $request)
    {
        return Inertia::render('admin/LoginPage');
    }
}
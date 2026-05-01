<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingsPage extends Controller
{
    public function __invoke(Request $request)
    {
        $settings = SiteSetting::getDefault();
        return Inertia::render('admin/SettingsPage', [
            'settings' => $settings,
        ]);
    }
}
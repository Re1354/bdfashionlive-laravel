<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CheckoutPage extends Controller
{
    public function __invoke(Request $request)
    {
        $settings = SiteSetting::getDefault();
        return Inertia::render('site/CheckoutPage', [
            'settings' => $settings,
        ]);
    }
}
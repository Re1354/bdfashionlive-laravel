<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomePage extends Controller
{
    public function __invoke(Request $request)
    {
        $settings = SiteSetting::getDefault();
        $products = Product::with('images')->orderBy('createdAt', 'desc')->take(16)->get();

        return Inertia::render('site/HomePage', [
            'products' => $products,
            'productsTotal' => Product::count(),
            'settings' => $settings,
        ]);
    }
}
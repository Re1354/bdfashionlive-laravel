<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderPage extends Controller
{
    public function __invoke(Request $request)
    {
        $settings = SiteSetting::getDefault();
        $productId = $request->query('product');
        $product = $productId ? Product::with('images')->find($productId) : null;

        return Inertia::render('site/OrderPage', [
            'product' => $product,
            'settings' => $settings,
        ]);
    }
}
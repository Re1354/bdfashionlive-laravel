<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductPage extends Controller
{
    public function __invoke(Request $request, string $slug)
    {
        $product = Product::with(['images', 'category'])->where('slug', $slug)->firstOrFail();
        $settings = SiteSetting::getDefault();
        $related = Product::with('images')
            ->where('categoryId', $product->categoryId)
            ->where('id', '!=', $product->id)
            ->orderBy('createdAt', 'desc')
            ->take(8)
            ->get();

        return Inertia::render('site/ProductPage', [
            'product' => $product,
            'related' => $related,
            'settings' => $settings,
        ]);
    }
}
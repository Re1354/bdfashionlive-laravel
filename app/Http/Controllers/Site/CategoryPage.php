<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoryPage extends Controller
{
    public function __invoke(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();
        $settings = SiteSetting::getDefault();

        $page = max(1, (int) $request->query('page', 1));
        $pageSize = 16;
        $products = Product::with('images')
            ->where('categoryId', $category->id)
            ->orderBy('createdAt', 'desc')
            ->skip(($page - 1) * $pageSize)
            ->take($pageSize)
            ->get();
        $total = Product::where('categoryId', $category->id)->count();

        return Inertia::render('site/CategoryPage', [
            'category' => $category,
            'products' => $products,
            'productsTotal' => $total,
            'page' => $page,
            'settings' => $settings,
        ]);
    }
}
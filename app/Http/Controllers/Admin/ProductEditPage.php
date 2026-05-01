<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductEditPage extends Controller
{
    public function __invoke(Request $request, string $id)
    {
        $product = Product::with('images')->findOrFail($id);
        $categories = Category::orderBy('order', 'asc')->get();
        return Inertia::render('admin/ProductEditPage', [
            'product' => $product,
            'categories' => $categories,
        ]);
    }
}
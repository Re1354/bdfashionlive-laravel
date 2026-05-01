<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoriesPage extends Controller
{
    public function __invoke(Request $request)
    {
        $categories = Category::withCount('products')->orderBy('order', 'asc')->get();
        return Inertia::render('admin/CategoriesPage', [
            'categories' => $categories,
        ]);
    }
}
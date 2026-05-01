<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductsListPage extends Controller
{
    public function __invoke(Request $request)
    {
        $page = max(1, (int) $request->query('page', 1));
        $pageSize = 20;
        $search = trim((string) $request->query('search', ''));
        $query = Product::with(['images', 'category']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', '%' . $search . '%')
                  ->orWhere('code', 'ilike', '%' . $search . '%');
            });
        }

        $total = (clone $query)->count();
        $items = $query->orderBy('createdAt', 'desc')
            ->skip(($page - 1) * $pageSize)
            ->take($pageSize)
            ->get();

        return Inertia::render('admin/ProductsListPage', [
            'products' => [
                'items' => $items,
                'total' => $total,
                'page' => $page,
                'pageSize' => $pageSize,
            ],
            'filters' => [
                'page' => $page,
                'search' => $search,
            ],
        ]);
    }
}
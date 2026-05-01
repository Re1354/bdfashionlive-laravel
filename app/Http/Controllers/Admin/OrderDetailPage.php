<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderDetailPage extends Controller
{
    public function __invoke(Request $request, string $id)
    {
        $order = Order::with('items')->findOrFail($id);
        return Inertia::render('admin/OrderDetailPage', [
            'order' => $order,
        ]);
    }
}
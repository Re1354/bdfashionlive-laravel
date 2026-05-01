<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrdersListPage extends Controller
{
    public function __invoke(Request $request)
    {
        $status = $request->query('status');
        $query = Order::with('items');

        if ($status) {
            $query->where('status', $status);
        }

        $orders = $query->orderBy('createdAt', 'desc')->get();

        return Inertia::render('admin/OrdersListPage', [
            'orders' => $orders,
            'statusFilter' => $status,
        ]);
    }
}
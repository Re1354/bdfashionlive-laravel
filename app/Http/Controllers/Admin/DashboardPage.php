<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardPage extends Controller
{
    public function __invoke(Request $request)
    {
        $now = Carbon::now();
        $since = $now->copy()->subDays(29)->startOfDay();

        $recent = Order::where('createdAt', '>=', $since)
            ->orderBy('createdAt', 'asc')
            ->get(['createdAt', 'total', 'status']);

        $bucket = [];
        for ($i = 29; $i >= 0; $i--) {
            $d = $now->copy()->subDays($i);
            $key = $d->format('n/j');
            $bucket[$key] = ['date' => $key, 'orders' => 0, 'revenue' => 0];
        }
        foreach ($recent as $o) {
            $key = Carbon::parse($o->createdAt)->format('n/j');
            if (isset($bucket[$key])) {
                $bucket[$key]['orders'] += 1;
                if ($o->status !== 'cancelled') {
                    $bucket[$key]['revenue'] += (int) $o->total;
                }
            }
        }

        $statusGroups = Order::selectRaw('status, count(*) as c')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['name' => $r->status, 'value' => (int) $r->c])
            ->values();

        return Inertia::render('admin/DashboardPage', [
            'stats' => [
                'products' => Product::count(),
                'categories' => Category::count(),
                'totalOrders' => Order::count(),
                'pendingOrders' => Order::where('status', 'pending')->count(),
            ],
            'totalRevenue' => (int) Order::where('status', '!=', 'cancelled')->sum('total'),
            'ordersByDay' => array_values($bucket),
            'statusGroups' => $statusGroups,
            'recentOrders' => Order::orderBy('createdAt', 'desc')->limit(5)->get(['id', 'name', 'phone', 'total', 'status', 'createdAt']),
        ]);
    }
}
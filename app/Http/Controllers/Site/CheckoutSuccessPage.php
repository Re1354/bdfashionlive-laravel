<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CheckoutSuccessPage extends Controller
{
    public function __invoke(Request $request)
    {
        $settings = SiteSetting::getDefault();
        $orderId = $request->query('order_id');
        $order = $orderId ? Order::with('items')->find($orderId) : null;

        return Inertia::render('site/CheckoutSuccessPage', [
            'order' => $order,
            'settings' => $settings,
        ]);
    }
}
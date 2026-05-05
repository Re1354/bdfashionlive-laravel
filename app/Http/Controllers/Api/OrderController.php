<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    private const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $query = Order::with('items');
        if ($status) $query->where('status', $status);

        $items = $query->orderBy('createdAt', 'desc')->take(200)->get();
        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $name = trim((string) $request->input('name', ''));
        $phone = trim((string) $request->input('phone', ''));
        $address = trim((string) $request->input('address', ''));
        $shipping = $request->input('shipping') === 'outside' ? 'outside' : 'inside';
        $items = (array) $request->input('items', []);

        if ($name === '' || $phone === '' || $address === '') {
            return response()->json(['error' => 'name, phone, address required'], 400);
        }

        $recentOrder = Order::where('phone', $phone)
            ->where('createdAt', '>=', now()->subDays(3))
            ->first();

        if ($recentOrder) {
            return response()->json(['error' => 'You have already placed an order recently. Please wait 3 days before ordering again with this number.'], 400);
        }

        if (count($items) === 0) {
            return response()->json(['error' => 'Cart is empty'], 400);
        }

        $settings = SiteSetting::getDefault();
        $subtotal = 0;
        $normalized = [];
        foreach ($items as $i) {
            $qty = max(1, (int) ($i['quantity'] ?? 0));
            $price = max(0, (int) ($i['unitPrice'] ?? 0));
            $subtotal += $qty * $price;
            $normalized[] = [
                'productId' => isset($i['productId']) ? (string) $i['productId'] : null,
                'productName' => (string) ($i['productName'] ?? ''),
                'productImage' => isset($i['productImage']) ? (string) $i['productImage'] : null,
                'quantity' => $qty,
                'unitPrice' => $price,
            ];
        }
        $shippingCost = $shipping === 'inside' ? $settings->shippingInside : $settings->shippingOutside;
        $total = $subtotal + $shippingCost;

        $order = DB::transaction(function () use ($name, $phone, $address, $shipping, $subtotal, $shippingCost, $total, $normalized) {
            $order = Order::create([
                'name' => $name,
                'phone' => $phone,
                'address' => $address,
                'shipping' => $shipping,
                'subtotal' => $subtotal,
                'shippingCost' => $shippingCost,
                'total' => $total,
                'status' => 'pending',
            ]);
            foreach ($normalized as $i) {
                OrderItem::create(array_merge($i, ['orderId' => $order->id]));
            }
            return $order->load('items');
        });

        return response()->json(['order' => $order], 201);
    }

    public function show(string $id): JsonResponse
    {
        $order = Order::with('items')->find($id);
        if (! $order) return response()->json(['error' => 'Not found'], 404);
        return response()->json(['order' => $order]);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $status = (string) $request->input('status', '');
        if (! in_array($status, self::STATUSES, true)) {
            return response()->json(['error' => 'Invalid status'], 400);
        }
        $order = Order::find($id);
        if (! $order) return response()->json(['error' => 'Not found'], 404);

        $order->status = $status;
        $order->save();
        return response()->json(['order' => $order]);
    }
}
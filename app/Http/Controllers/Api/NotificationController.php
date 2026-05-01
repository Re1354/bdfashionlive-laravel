<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Review;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'orders' => Order::where('status', 'pending')->count(),
            'reviews' => Review::where('approved', false)->count(),
        ]);
    }
}
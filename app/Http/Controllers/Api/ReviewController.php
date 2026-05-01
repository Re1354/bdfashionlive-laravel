<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminSession;
use App\Models\AdminUser;
use App\Models\Product;
use App\Models\Review;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $productId = $request->query('productId');
        $filter = $request->query('filter');

        $admin = $this->resolveAdmin($request);
        $allowUnapproved = Permissions::can($admin, 'reviews');

        $query = Review::query();

        if ($productId) $query->where('productId', $productId);

        if (! $allowUnapproved) {
            $query->where('approved', true);
        } elseif ($filter === 'pending') {
            $query->where('approved', false);
        } elseif ($filter === 'approved') {
            $query->where('approved', true);
        }

        if (! $productId) $query->with(['product:id,name,slug']);

        $reviews = $query->orderBy('createdAt', 'desc')
            ->take($productId ? 50 : 100)
            ->get();

        return response()->json(['reviews' => $reviews]);
    }

    public function store(Request $request): JsonResponse
    {
        $productId = trim((string) $request->input('productId', ''));
        $name = trim((string) $request->input('name', ''));
        $phone = trim((string) $request->input('phone', ''));
        $email = trim((string) $request->input('email', ''));
        $contact = trim((string) $request->input('contact', '')) ?: ($phone ?: $email);
        $comment = trim((string) $request->input('comment', ''));
        $rating = max(1, min(5, (int) round((float) $request->input('rating', 0))));

        $images = collect((array) $request->input('images', []))
            ->filter(fn($v) => is_string($v) && str_starts_with($v, '/uploads/'))
            ->take(5)
            ->values()
            ->all();

        if ($productId === '' || $name === '' || $comment === '' || $rating < 1) {
            return response()->json(['error' => 'Missing required fields'], 400);
        }
        if (! Product::where('id', $productId)->exists()) {
            return response()->json(['error' => 'Product not found'], 404);
        }

        $review = Review::create([
            'productId' => $productId,
            'name' => $name,
            'contact' => $contact,
            'phone' => $phone,
            'email' => $email,
            'rating' => $rating,
            'comment' => $comment,
            'images' => $images,
            'approved' => false,
        ]);

        return response()->json(['review' => $review], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $approved = $request->input('approved');
        if (! is_bool($approved)) {
            return response()->json(['error' => 'approved (boolean) required'], 400);
        }
        $review = Review::find($id);
        if (! $review) return response()->json(['error' => 'Not found'], 404);
        $review->approved = $approved;
        $review->save();
        return response()->json(['review' => $review]);
    }

    public function destroy(string $id): JsonResponse
    {
        $review = Review::find($id);
        if ($review) $review->delete();
        return response()->json(['ok' => true]);
    }

    private function resolveAdmin(Request $request): ?AdminUser
    {
        $token = $request->cookie('admin_session');
        if (! $token) return null;
        $session = AdminSession::with('user')->where('token', $token)->first();
        if (! $session || $session->expiresAt->isPast()) return null;
        return $session->user && $session->user->active ? $session->user : null;
    }
}
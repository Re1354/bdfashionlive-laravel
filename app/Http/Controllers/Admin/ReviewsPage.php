<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReviewsPage extends Controller
{
    public function __invoke(Request $request)
    {
        $filter = $request->query('filter', 'all');
        $query = Review::with('product:id,name,slug');

        if ($filter === 'pending') {
            $query->where('approved', false);
        } elseif ($filter === 'approved') {
            $query->where('approved', true);
        }

        $reviews = $query->orderBy('createdAt', 'desc')->get();

        return Inertia::render('admin/ReviewsPage', [
            'reviews' => $reviews,
            'filter' => $filter,
        ]);
    }
}
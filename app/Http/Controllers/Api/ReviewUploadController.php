<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

class ReviewUploadController extends Controller
{
    private const REVIEW_ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    private const REVIEW_MAX = 10 * 1024 * 1024;

    public function store(Request $request): JsonResponse
    {
        $file = $request->file('file');
        if (! $file instanceof UploadedFile) {
            return response()->json(['error' => 'file field required'], 400);
        }
        try {
            $url = UploadController::save($file, self::REVIEW_ALLOWED, self::REVIEW_MAX);
            return response()->json(['url' => $url]);
        } catch (\Throwable $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
}
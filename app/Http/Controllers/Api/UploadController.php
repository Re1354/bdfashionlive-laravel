<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

class UploadController extends Controller
{
    private const ADMIN_ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    private const ADMIN_MAX = 8 * 1024 * 1024;

    public function store(Request $request): JsonResponse
    {
        $file = $request->file('file');
        if (! $file instanceof UploadedFile) {
            return response()->json(['error' => 'file field required'], 400);
        }
        try {
            $url = self::save($file, self::ADMIN_ALLOWED, self::ADMIN_MAX);
            return response()->json(['url' => $url]);
        } catch (\Throwable $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    public static function save(UploadedFile $file, array $allowedMimes, int $maxBytes): string
    {
        $mime = $file->getMimeType();
        if (! in_array($mime, $allowedMimes, true)) {
            throw new \RuntimeException("Unsupported file type: {$mime}");
        }
        if ($file->getSize() > $maxBytes) {
            $mb = (int) round($maxBytes / (1024 * 1024));
            throw new \RuntimeException("File too large (max {$mb}MB)");
        }

        $ext = match ($mime) {
            'image/jpeg' => '.jpg',
            'image/png' => '.png',
            'image/webp' => '.webp',
            'image/gif' => '.gif',
            'image/avif' => '.avif',
            default => '.bin',
        };

        $id = bin2hex(random_bytes(12));
        $filename = $id . $ext;

        $dir = public_path('uploads');
        if (! is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        $file->move($dir, $filename);

        return '/uploads/' . $filename;
    }
}
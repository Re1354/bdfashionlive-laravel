<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Support\Slugify;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $pageSize = min(48, max(1, (int) $request->query('pageSize', 16)));
        $categorySlug = $request->query('category');
        $search = trim((string) $request->query('search', ''));

        $query = Product::with(['images', 'category']);

        if ($categorySlug) {
            $query->whereHas('category', fn($q) => $q->where('slug', $categorySlug));
        }
        if ($search !== '') {
            $like = '%' . $search . '%';
            $query->where(function ($q) use ($like) {
                $q->where('name', 'ilike', $like)
                  ->orWhere('code', 'ilike', $like);
            });
        }

        $total = (clone $query)->count();
        $items = $query->orderBy('createdAt', 'desc')
            ->skip(($page - 1) * $pageSize)
            ->take($pageSize)
            ->get();

        return response()->json([
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'pageSize' => $pageSize,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $name = trim((string) $request->input('name', ''));
        if ($name === '') {
            return response()->json(['error' => 'name is required'], 400);
        }

        $slug = $request->input('slug')
            ? Slugify::slug((string) $request->input('slug'))
            : Slugify::slug($name) . '-' . base_convert((string) (int) (microtime(true) * 1000), 10, 36);

        $images = collect((array) $request->input('images', []))
            ->filter(fn($v) => is_string($v) && $v !== '')
            ->values();

        $product = DB::transaction(function () use ($request, $name, $slug, $images) {
            $product = Product::create([
                'name' => $name,
                'slug' => $slug,
                'code' => $request->input('code') ? (string) $request->input('code') : null,
                'price' => (int) ($request->input('price') ?? 0),
                'oldPrice' => $request->input('oldPrice') ? (int) $request->input('oldPrice') : null,
                'onSale' => (bool) ($request->input('onSale') ?? true),
                'description' => (string) ($request->input('description') ?? ''),
                'featured' => (bool) ($request->input('featured') ?? false),
                'categoryId' => $request->input('categoryId') ? (string) $request->input('categoryId') : null,
                'flashOfferEnabled' => (bool) ($request->input('flashOfferEnabled') ?? false),
                'flashOfferEndsAt' => $request->input('flashOfferEndsAt') ?: null,
                'soldCounterEnabled' => (bool) ($request->input('soldCounterEnabled') ?? false),
                'soldCounterText' => $request->input('soldCounterText') ? (string) $request->input('soldCounterText') : null,
            ]);

            foreach ($images as $i => $url) {
                ProductImage::create([
                    'productId' => $product->id,
                    'url' => $url,
                    'order' => $i,
                ]);
            }

            return $product->load('images');
        });

        return response()->json(['product' => $product], 201);
    }

    public function show(string $id): JsonResponse
    {
        $product = Product::with(['images', 'category'])
            ->where('id', $id)
            ->orWhere('slug', $id)
            ->first();
        if (! $product) {
            return response()->json(['error' => 'Not found'], 404);
        }
        return response()->json(['product' => $product]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['error' => 'Not found'], 404);
        }

        $images = collect((array) $request->input('images', []))
            ->filter(fn($v) => is_string($v) && $v !== '')
            ->values();

        DB::transaction(function () use ($request, $product, $images) {
            ProductImage::where('productId', $product->id)->delete();

            $product->name = (string) ($request->input('name') ?? '');
            if ($request->input('slug')) {
                $product->slug = Slugify::slug((string) $request->input('slug'));
            }
            $product->code = $request->input('code') ? (string) $request->input('code') : null;
            $product->price = (int) ($request->input('price') ?? 0);
            $product->oldPrice = $request->input('oldPrice') ? (int) $request->input('oldPrice') : null;
            $product->onSale = (bool) ($request->input('onSale') ?? true);
            $product->description = (string) ($request->input('description') ?? '');
            $product->featured = (bool) ($request->input('featured') ?? false);
            $product->categoryId = $request->input('categoryId') ? (string) $request->input('categoryId') : null;
            $product->flashOfferEnabled = (bool) ($request->input('flashOfferEnabled') ?? false);
            $product->flashOfferEndsAt = $request->input('flashOfferEndsAt') ?: null;
            $product->soldCounterEnabled = (bool) ($request->input('soldCounterEnabled') ?? false);
            $product->soldCounterText = $request->input('soldCounterText') ? (string) $request->input('soldCounterText') : null;
            $product->save();

            foreach ($images as $i => $url) {
                ProductImage::create([
                    'productId' => $product->id,
                    'url' => $url,
                    'order' => $i,
                ]);
            }
        });

        return response()->json(['product' => $product->load('images')]);
    }

    public function destroy(string $id): JsonResponse
    {
        $product = Product::find($id);
        if ($product) $product->delete();
        return response()->json(['ok' => true]);
    }
}
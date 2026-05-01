<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Support\Slugify;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Category::withCount('products')
            ->orderBy('order', 'asc')
            ->orderBy('createdAt', 'asc')
            ->get()
            ->map(fn(Category $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'slug' => $c->slug,
                'order' => $c->order,
                'createdAt' => $c->createdAt,
                '_count' => ['products' => (int) $c->products_count],
            ]);

        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $name = trim((string) $request->input('name', ''));
        if ($name === '') {
            return response()->json(['error' => 'Name is required.'], 400);
        }

        $rawSlug = trim((string) $request->input('slug', '')) ?: $name;
        $slug = Slugify::unique($rawSlug, fn(string $s) => Category::where('slug', $s)->exists());

        $order = $request->has('order')
            ? (int) $request->input('order')
            : ((int) Category::max('order') + 1);

        $category = Category::create([
            'name' => $name,
            'slug' => $slug,
            'order' => $order,
        ]);

        return response()->json(['category' => $category], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $category = Category::find($id);
        if (! $category) {
            return response()->json(['error' => 'Not found'], 404);
        }

        if ($request->has('name')) {
            $name = trim((string) $request->input('name'));
            if ($name !== '') $category->name = $name;
        }

        if ($request->has('slug')) {
            $slugInput = trim((string) $request->input('slug'));
            if ($slugInput !== '') {
                $newSlug = Slugify::slug($slugInput);
                if ($newSlug !== $category->slug) {
                    $newSlug = Slugify::unique($newSlug, fn(string $s) => Category::where('slug', $s)->where('id', '!=', $category->id)->exists());
                }
                $category->slug = $newSlug;
            }
        }

        if ($request->has('order')) {
            $category->order = (int) $request->input('order');
        }

        $category->save();
        return response()->json(['category' => $category]);
    }

    public function destroy(string $id): JsonResponse
    {
        $category = Category::find($id);
        if (! $category) {
            return response()->json(['ok' => true]);
        }

        Product::where('categoryId', $category->id)->update(['categoryId' => null]);
        $category->delete();

        return response()->json(['ok' => true]);
    }
}
<?php

use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\ReviewUploadController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\UploadController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('logout', [AuthController::class, 'logout']);

    Route::middleware('admin')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('me/password', [AuthController::class, 'changePassword']);
        Route::get('notifications', [NotificationController::class, 'index']);
        Route::middleware('permission:dashboard')->get('dashboard', [DashboardController::class, 'index']);
    });
});

Route::get('products', [ProductController::class, 'index']);
Route::get('products/{id}', [ProductController::class, 'show']);
Route::get('categories', [CategoryController::class, 'index']);
Route::get('settings', [SettingsController::class, 'show']);
Route::get('reviews', [ReviewController::class, 'index']);
Route::post('orders', [OrderController::class, 'store']);
Route::post('reviews', [ReviewController::class, 'store']);
Route::post('reviews/upload', [ReviewUploadController::class, 'store']);

Route::middleware('admin')->group(function () {
    Route::middleware('permission:products')->group(function () {
        Route::post('products', [ProductController::class, 'store']);
        Route::put('products/{id}', [ProductController::class, 'update']);
        Route::delete('products/{id}', [ProductController::class, 'destroy']);
        Route::post('upload', [UploadController::class, 'store']);
    });
    Route::middleware('permission:categories')->group(function () {
        Route::post('categories', [CategoryController::class, 'store']);
        Route::put('categories/{id}', [CategoryController::class, 'update']);
        Route::delete('categories/{id}', [CategoryController::class, 'destroy']);
    });
    Route::middleware('permission:orders')->group(function () {
        Route::get('orders', [OrderController::class, 'index']);
        Route::get('orders/export/bulk', [ExportController::class, 'exportAll']);
        Route::get('orders/{id}/export', [ExportController::class, 'exportSingle']);
        Route::get('orders/{id}', [OrderController::class, 'show']);
        Route::patch('orders/{id}', [OrderController::class, 'updateStatus']);
    });
    Route::middleware('permission:settings')->group(function () {
        Route::put('settings', [SettingsController::class, 'update']);
    });
    Route::middleware('permission:reviews')->group(function () {
        Route::patch('reviews/{id}', [ReviewController::class, 'update']);
        Route::delete('reviews/{id}', [ReviewController::class, 'destroy']);
    });
    Route::middleware('owner')->group(function () {
        Route::get('admin-users', [AdminUserController::class, 'index']);
        Route::post('admin-users', [AdminUserController::class, 'store']);
        Route::put('admin-users/{id}', [AdminUserController::class, 'update']);
        Route::delete('admin-users/{id}', [AdminUserController::class, 'destroy']);
    });
});

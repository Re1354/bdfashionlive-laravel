<?php

use App\Http\Controllers\Site\HomePage;
use App\Http\Controllers\Site\ProductPage;
use App\Http\Controllers\Site\CategoryPage;
use App\Http\Controllers\Site\CheckoutPage;
use App\Http\Controllers\Site\CheckoutSuccessPage;
use App\Http\Controllers\Site\OrderPage;
use App\Http\Controllers\Admin\LoginPage;
use App\Http\Controllers\Admin\DashboardPage;
use App\Http\Controllers\Admin\ProductsListPage;
use App\Http\Controllers\Admin\ProductNewPage;
use App\Http\Controllers\Admin\ProductEditPage;
use App\Http\Controllers\Admin\CategoriesPage;
use App\Http\Controllers\Admin\OrdersListPage;
use App\Http\Controllers\Admin\OrderDetailPage;
use App\Http\Controllers\Admin\ReviewsPage;
use App\Http\Controllers\Admin\UsersPage;
use App\Http\Controllers\Admin\SettingsPage;
use App\Http\Controllers\Admin\AccountPage;
use Illuminate\Support\Facades\Route;

// Site routes
Route::get('/', [HomePage::class, '__invoke'])->name('home');
Route::get('/product/{slug}', [ProductPage::class, '__invoke'])->name('product');
Route::get('/category/{slug}', [CategoryPage::class, '__invoke'])->name('category');
Route::get('/checkout', [CheckoutPage::class, '__invoke'])->name('checkout');
Route::get('/checkout/success', [CheckoutSuccessPage::class, '__invoke'])->name('checkout.success');
Route::get('/order', [OrderPage::class, '__invoke'])->name('order');

// Admin routes
Route::get('/admin', function () {
    return redirect()->route('admin.login');
});

Route::prefix('admin')->group(function () {
    Route::get('/login', [LoginPage::class, '__invoke'])->name('admin.login');
    Route::get('/dashboard', [DashboardPage::class, '__invoke'])->name('admin.dashboard')->middleware('admin');
    Route::get('/products', [ProductsListPage::class, '__invoke'])->name('admin.products')->middleware('admin');
    Route::get('/products/new', [ProductNewPage::class, '__invoke'])->name('admin.products.new')->middleware('admin');
    Route::get('/products/{id}/edit', [ProductEditPage::class, '__invoke'])->name('admin.products.edit')->middleware('admin');
    Route::get('/categories', [CategoriesPage::class, '__invoke'])->name('admin.categories')->middleware('admin');
    Route::get('/orders', [OrdersListPage::class, '__invoke'])->name('admin.orders')->middleware('admin');
    Route::get('/orders/{id}', [OrderDetailPage::class, '__invoke'])->name('admin.orders.detail')->middleware('admin');
    Route::get('/reviews', [ReviewsPage::class, '__invoke'])->name('admin.reviews')->middleware('admin');
    Route::get('/users', [UsersPage::class, '__invoke'])->name('admin.users')->middleware('admin');
    Route::get('/settings', [SettingsPage::class, '__invoke'])->name('admin.settings')->middleware('admin');
    Route::get('/account', [AccountPage::class, '__invoke'])->name('admin.account')->middleware('admin');
});
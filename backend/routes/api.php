<?php

use App\Http\Controllers\Api\Account\AuthController as AccountAuthController;
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Public\AuthController as PublicAuthController;
use App\Http\Controllers\Api\Public\CategoryController as PublicCategoryController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
    ]);
});

Route::get('/categories', [PublicCategoryController::class, 'index']);

Route::post('/register', [PublicAuthController::class, 'register'])
    ->middleware('throttle:register');
Route::post('/login', [PublicAuthController::class, 'login'])
    ->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AccountAuthController::class, 'me']);
    Route::post('/logout', [AccountAuthController::class, 'logout']);
});

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Declared before the resource so `categories/reorder` is not captured as `{category}`.
    Route::patch('/categories/reorder', [AdminCategoryController::class, 'reorder']);
    Route::apiResource('categories', AdminCategoryController::class);
});

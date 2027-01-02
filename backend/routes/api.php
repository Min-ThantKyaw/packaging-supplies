<?php

use App\Http\Controllers\Api\Account\AuthController as AccountAuthController;
use App\Http\Controllers\Api\Public\AuthController as PublicAuthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
    ]);
});

Route::post('/login', [PublicAuthController::class, 'login'])
    ->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AccountAuthController::class, 'me']);
    Route::post('/logout', [AccountAuthController::class, 'logout']);
});

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/ping', function () {
        return response()->json([
            'data' => ['status' => 'ok'],
        ]);
    });
});

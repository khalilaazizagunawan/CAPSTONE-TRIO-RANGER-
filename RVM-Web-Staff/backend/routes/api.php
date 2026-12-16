<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RvmMachineController;
use App\Http\Controllers\Api\MaterialPriceController;
use App\Http\Controllers\Api\RemoteTransactionController;
use App\Http\Controllers\Api\IntegrationMachineController;
use Illuminate\Support\Facades\Route;

// ==========================================
// PUBLIC AUTH ENDPOINTS
// ==========================================

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

// ==========================================
// ENDPOINT YANG MEMBUTUHKAN LOGIN
// ==========================================

Route::middleware('auth:sanctum')->group(function () {

    // ======================================
    // KHUSUS ADMIN
    // ======================================

    Route::middleware('role:admin')->group(function () {

        // Statistik dan analitik dashboard khusus Admin
        Route::get('dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('dashboard/analytics', [DashboardController::class, 'analytics']);

        // Mesin RVM
        Route::get('machines/{machine}/qr', [RvmMachineController::class, 'qr']);
        Route::apiResource('machines', RvmMachineController::class);

        // Manajemen pengguna
        Route::apiResource('users', UserController::class);

        // Manajemen harga material (CRUD)
        Route::apiResource('material-prices', MaterialPriceController::class);

        // Monitoring transaksi
        Route::get('transactions', [RemoteTransactionController::class, 'index']);
        Route::get('transactions/{transactionId}', [RemoteTransactionController::class, 'show']);
        Route::patch(
            'transactions/{transactionId}/status',
            [RemoteTransactionController::class, 'updateStatus']
        );
    });
});


// Internal endpoint: hanya Backend User yang memiliki token integrasi dapat memvalidasi QR.
Route::post('integration/machines/validate-qr', [IntegrationMachineController::class, 'validateQr']);

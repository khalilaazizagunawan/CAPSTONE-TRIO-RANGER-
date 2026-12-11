<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RvmMachineController;
use App\Http\Controllers\Api\MaterialPriceController;
use App\Http\Controllers\Api\WasteTransactionController;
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

    // Transaksi setoran dan riwayat milik pengguna yang sedang login
    Route::post('transactions', [WasteTransactionController::class, 'store']);
    Route::get('my/transactions', [WasteTransactionController::class, 'myTransactions']);
    Route::get('my/transactions/{wasteTransaction}', [WasteTransactionController::class, 'myTransactionDetail']);
    Route::get('my/wallet', [WasteTransactionController::class, 'myWallet']);

    // Validasi QR mesin RVM
    Route::post('machines/scan', [RvmMachineController::class, 'scan']);

    // ======================================
    // MATERIAL PRICE UNTUK USER FLUTTER
    // ======================================

    // User hanya dapat melihat material yang aktif
    Route::get(
        'material-prices/active',
        [MaterialPriceController::class, 'active']
    );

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
        Route::get('transactions', [WasteTransactionController::class, 'index']);
        Route::get('transactions/{wasteTransaction}', [WasteTransactionController::class, 'show']);
        Route::patch(
            'transactions/{wasteTransaction}/status',
            [WasteTransactionController::class, 'updateStatus']
        );
    });
});

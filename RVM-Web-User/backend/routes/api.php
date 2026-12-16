<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\WasteTransactionController;
use App\Http\Controllers\Api\RvmMachineController;
use App\Http\Controllers\Api\MaterialPriceController;
use App\Http\Controllers\Api\IntegrationTransactionController;

// Public authentication
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

// Endpoints for authenticated users
Route::middleware('auth:sanctum')->group(function () {
    Route::post('transactions', [WasteTransactionController::class, 'store']);
    Route::get('my/transactions', [WasteTransactionController::class, 'myTransactions']);
    Route::get('my/transactions/{wasteTransaction}', [WasteTransactionController::class, 'myTransactionDetail']);
    Route::get('my/wallet', [WasteTransactionController::class, 'myWallet']);
    Route::post('machines/scan', [RvmMachineController::class, 'scan']);
    Route::get('material-prices/active', [MaterialPriceController::class, 'active']);
});

// Internal service-to-service endpoints. Token is checked in controller.
Route::prefix('integration')->group(function () {
    Route::get('transactions', [IntegrationTransactionController::class, 'index']);
    Route::get('transactions/{wasteTransaction}', [IntegrationTransactionController::class, 'show']);
    Route::patch('transactions/{wasteTransaction}/status', [IntegrationTransactionController::class, 'updateStatus']);
});

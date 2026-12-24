<?php

use App\Http\Controllers\Api\V1\ApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok', 'service' => 'healthcaremall-api']));
    Route::get('/plans', [ApiController::class, 'plans']);
    Route::get('/products', [ApiController::class, 'products']);
    Route::get('/listings', [ApiController::class, 'listings']);

    Route::middleware(['auth:web', 'tenant.context'])->prefix('/tenants/{tenant}')->group(function () {
        Route::get('/contacts', [ApiController::class, 'tenantContacts']);
        Route::get('/dcrs', [ApiController::class, 'tenantDcrs']);
    });
});

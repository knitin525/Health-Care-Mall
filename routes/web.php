<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public pages
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/solutions/pharma', [PublicController::class, 'solutionsPharma'])->name('solutions.pharma');
Route::get('/pricing', [PublicController::class, 'pricing'])->name('pricing');
Route::get('/about', [PublicController::class, 'about'])->name('about');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');
Route::post('/leads', [PublicController::class, 'submitLead'])->middleware('throttle:10,1')->name('leads.store');
Route::get('/privacy', fn () => Inertia::render('Public/Policy', ['kind' => 'privacy']))->name('privacy');
Route::get('/terms', fn () => Inertia::render('Public/Policy', ['kind' => 'terms']))->name('terms');

// Auth
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
});
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Tenant Pharma Automation Workspace
Route::middleware(['auth', 'tenant.context'])
    ->prefix('/app/{tenant}')
    ->group(function () {
        Route::get('/', [\App\Http\Controllers\Tenant\DashboardController::class, 'index'])->name('tenant.dashboard');
        Route::get('/team', [\App\Http\Controllers\Tenant\TeamController::class, 'index'])->name('tenant.team');
        Route::post('/team', [\App\Http\Controllers\Tenant\TeamController::class, 'store']);
        Route::post('/team/{membershipId}/toggle', [\App\Http\Controllers\Tenant\TeamController::class, 'toggleStatus']);

        Route::get('/territories', [\App\Http\Controllers\Tenant\TerritoryController::class, 'index'])->name('tenant.territories');
        Route::post('/territories', [\App\Http\Controllers\Tenant\TerritoryController::class, 'store']);

        Route::get('/contacts', [\App\Http\Controllers\Tenant\ContactController::class, 'index'])->name('tenant.contacts');
        Route::post('/contacts', [\App\Http\Controllers\Tenant\ContactController::class, 'store']);
        Route::post('/contacts/import', [\App\Http\Controllers\Tenant\ContactController::class, 'importCsv']);

        Route::get('/tour-plans', [\App\Http\Controllers\Tenant\TourPlanController::class, 'index'])->name('tenant.tour_plans');
        Route::post('/tour-plans', [\App\Http\Controllers\Tenant\TourPlanController::class, 'store']);
        Route::post('/tour-plans/{id}/submit', [\App\Http\Controllers\Tenant\TourPlanController::class, 'submit']);
        Route::post('/tour-plans/{id}/approve', [\App\Http\Controllers\Tenant\TourPlanController::class, 'approve']);
        Route::post('/tour-plans/{id}/return', [\App\Http\Controllers\Tenant\TourPlanController::class, 'returnPlan']);

        Route::get('/dcrs', [\App\Http\Controllers\Tenant\DcrController::class, 'index'])->name('tenant.dcrs');
        Route::post('/dcrs', [\App\Http\Controllers\Tenant\DcrController::class, 'store']);
        Route::post('/dcrs/{id}/submit', [\App\Http\Controllers\Tenant\DcrController::class, 'submit']);
        Route::post('/dcrs/{id}/approve', [\App\Http\Controllers\Tenant\DcrController::class, 'approve']);
        Route::post('/dcrs/{id}/return', [\App\Http\Controllers\Tenant\DcrController::class, 'returnDcr']);

        Route::get('/expenses', [\App\Http\Controllers\Tenant\ExpenseController::class, 'index'])->name('tenant.expenses');
        Route::post('/expenses', [\App\Http\Controllers\Tenant\ExpenseController::class, 'store']);
        Route::get('/expenses/files/{fileId}', [\App\Http\Controllers\Tenant\ExpenseController::class, 'downloadReceipt'])->name('tenant.expenses.file');
        Route::post('/expenses/{id}/approve', [\App\Http\Controllers\Tenant\ExpenseController::class, 'approve']);
        Route::post('/expenses/{id}/settle', [\App\Http\Controllers\Tenant\ExpenseController::class, 'settle']);

        Route::get('/products', [\App\Http\Controllers\Tenant\ProductMasterController::class, 'index'])->name('tenant.products');
        Route::post('/products', [\App\Http\Controllers\Tenant\ProductMasterController::class, 'store']);

        Route::get('/targets', [\App\Http\Controllers\Tenant\TargetReportController::class, 'targets'])->name('tenant.targets');
        Route::post('/targets', [\App\Http\Controllers\Tenant\TargetReportController::class, 'storeTarget']);
        Route::get('/reports/dcrs.csv', [\App\Http\Controllers\Tenant\TargetReportController::class, 'exportDcrsCsv'])->name('tenant.reports.dcrs');
    });

// HCM Marketplace & Razorpay Webhooks
Route::get('/marketplace', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'index'])->name('marketplace.index');
Route::get('/products/{slug}', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'show'])->name('marketplace.show');
Route::post('/checkout/orders', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'createOrder'])->middleware('auth')->name('checkout.orders');
Route::post('/webhooks/razorpay', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'webhook'])->name('webhooks.razorpay');
Route::get('/account/downloads/{entitlementId}', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'generateSignedDownload'])->middleware('auth')->name('marketplace.download');
Route::get('/downloads/signed/{entitlement}', [\App\Http\Controllers\Commerce\MarketplaceController::class, 'serveSignedFile'])->middleware('auth')->name('marketplace.download.serve');

// HCM Connect Directory
Route::get('/directory', [\App\Http\Controllers\Directory\DirectoryController::class, 'index'])->name('directory.index');
Route::get('/companies/{slug}', [\App\Http\Controllers\Directory\DirectoryController::class, 'show'])->name('directory.show');
Route::post('/companies/{slug}/enquiries', [\App\Http\Controllers\Directory\DirectoryController::class, 'sendEnquiry'])->middleware('throttle:5,1')->name('directory.enquiry');

// V2 HCM Affiliate (Health Store) & HCM Own Brands (Shop)
Route::get('/health-store', [\App\Http\Controllers\Affiliate\HealthStoreController::class, 'index'])->name('health_store.index');
Route::get('/offers/{slug}', [\App\Http\Controllers\Affiliate\HealthStoreController::class, 'show'])->name('health_store.show');
Route::get('/go/offer/{slug}', [\App\Http\Controllers\Affiliate\HealthStoreController::class, 'outboundRedirect'])->name('health_store.redirect');

Route::get('/our-brands', [\App\Http\Controllers\Fulfilment\OwnBrandsController::class, 'index'])->name('our_brands.index');
Route::get('/shop/{slug}', [\App\Http\Controllers\Fulfilment\OwnBrandsController::class, 'show'])->name('our_brands.show');
Route::post('/shop/{slug}/order', [\App\Http\Controllers\Fulfilment\OwnBrandsController::class, 'placeOrder'])->middleware('auth')->name('our_brands.order');

// HCM Resources CMS & Sitemap
Route::get('/resources', [\App\Http\Controllers\Content\ResourceController::class, 'index'])->name('resources.index');
Route::get('/resources/{slug}', [\App\Http\Controllers\Content\ResourceController::class, 'show'])->name('resources.show');
Route::get('/sitemap.xml', [\App\Http\Controllers\Content\ResourceController::class, 'sitemap'])->name('sitemap');

// Authenticated Buyer / Applicant Account & MFA
Route::middleware('auth')->group(function () {
    Route::get('/mfa/challenge', [\App\Http\Controllers\Auth\MfaController::class, 'showChallenge'])->name('mfa.challenge');
    Route::post('/mfa/challenge', [\App\Http\Controllers\Auth\MfaController::class, 'verifyChallenge'])->middleware('throttle:10,1');
});

Route::middleware(['auth', 'mfa.verified'])->prefix('/account')->group(function () {
    Route::get('/', [\App\Http\Controllers\AccountController::class, 'index'])->name('account.index');
    Route::post('/mfa/enable', [\App\Http\Controllers\Auth\MfaController::class, 'enable'])->name('account.mfa.enable');
    Route::post('/mfa/disable', [\App\Http\Controllers\Auth\MfaController::class, 'disable'])->name('account.mfa.disable');
    Route::post('/listings', [\App\Http\Controllers\Directory\DirectoryController::class, 'apply'])->name('account.listings.apply');
    Route::post('/privacy-requests', [\App\Http\Controllers\AccountController::class, 'storePrivacyRequest'])->name('account.privacy.store');
});

// Platform Admin (Unified V2 Control Centre)
Route::middleware(['auth', 'mfa.verified', 'platform.admin'])->prefix('/admin')->group(function () {
    Route::get('/', [\App\Http\Controllers\Admin\AdminController::class, 'index'])->name('admin.dashboard');
    Route::post('/feature-flags/{id}/toggle', [\App\Http\Controllers\Admin\AdminController::class, 'toggleFeatureFlag']);

    Route::post('/digital-products', [\App\Http\Controllers\Admin\AdminController::class, 'storeDigitalProduct']);
    Route::post('/digital-products/{id}/archive', [\App\Http\Controllers\Admin\AdminController::class, 'archiveDigitalProduct']);

    Route::post('/affiliate/providers', [\App\Http\Controllers\Admin\AdminController::class, 'storeAffiliateProvider']);
    Route::post('/affiliate/providers/{id}/toggle', [\App\Http\Controllers\Admin\AdminController::class, 'toggleAffiliateProvider']);
    Route::post('/affiliate/offers', [\App\Http\Controllers\Admin\AdminController::class, 'storeAffiliateOffer']);
    Route::post('/affiliate/reports/import', [\App\Http\Controllers\Admin\AdminController::class, 'importAffiliateReport']);

    Route::post('/own-brands/skus', [\App\Http\Controllers\Admin\AdminController::class, 'storePhysicalSku']);
    Route::post('/own-brands/skus/{id}/review', [\App\Http\Controllers\Admin\AdminController::class, 'reviewPhysicalSku']);
    Route::post('/own-brands/lots', [\App\Http\Controllers\Admin\AdminController::class, 'intakeInventoryLot']);
    Route::post('/own-brands/lots/{id}/release', [\App\Http\Controllers\Admin\AdminController::class, 'releaseInventoryLot']);
    Route::post('/own-brands/lots/{lotId}/recall', [\App\Http\Controllers\Admin\AdminController::class, 'triggerRecall']);
    Route::post('/own-brands/returns/{id}/review', [\App\Http\Controllers\Admin\AdminController::class, 'reviewPhysicalReturn']);
    Route::post('/physical-orders/{orderId}/dispatch', [\App\Http\Controllers\Fulfilment\OwnBrandsController::class, 'dispatchOrder']);

    Route::post('/listings/{id}/review', [\App\Http\Controllers\Admin\AdminController::class, 'reviewListing'])->name('admin.listings.review');
    Route::post('/posts/{id}/publish', [\App\Http\Controllers\Admin\AdminController::class, 'publishPost'])->name('admin.posts.publish');
});

// Legacy URL Redirects & 404 Fallback
Route::fallback(function (\Illuminate\Http\Request $request) {
    $path = '/'.ltrim($request->path(), '/');
    if (\Illuminate\Support\Facades\Schema::hasTable('redirects')) {
        $redirect = \Illuminate\Support\Facades\DB::table('redirects')->where('from_path', $path)->first();
        if ($redirect) {
            return redirect($redirect->to_path, (int) $redirect->status_code);
        }
    }
    abort(404);
});

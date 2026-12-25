<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Affiliate\Models\AffiliateOffer;
use App\Domain\Affiliate\Models\AffiliateProvider;
use App\Domain\Affiliate\Models\AffiliateReportRow;
use App\Domain\Audit\Models\AuditEvent;
use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Billing\Models\Plan;
use App\Domain\Billing\Models\Subscription;
use App\Domain\Commerce\Models\Order;
use App\Domain\Commerce\Models\Product;
use App\Domain\Compliance\Models\Brand;
use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Directory\Models\Listing;
use App\Domain\Fulfilment\Models\PhysicalOrder;
use App\Domain\Fulfilment\Models\PhysicalReturn;
use App\Domain\Fulfilment\Models\RecallCase;
use App\Domain\Fulfilment\Services\InventoryFulfilmentService;
use App\Domain\Inventory\Models\InventoryLot;
use App\Domain\Inventory\Models\InventoryMovement;
use App\Domain\Inventory\Models\Warehouse;
use App\Domain\Tenancy\Models\Tenant;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(): Response
    {
        $saasMrrPaise = (int) Subscription::where('subscriptions.status', 'active')
            ->join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->sum('plans.price_paise');

        $digitalNetSalesPaise = (int) Order::where('status', 'paid')->sum('total_paise');

        $directoryVerifiedCount = Listing::where('status', 'approved')->where('tier', 'verified')->count();
        $directoryFeaturedCount = Listing::where('status', 'approved')->where('tier', 'featured')->count();
        $directoryAnnualCashPaise = ($directoryVerifiedCount * 299900) + ($directoryFeaturedCount * 999900);

        $affiliateEstimatedPaise = (int) AffiliateReportRow::sum('estimated_commission_paise');
        $affiliateConfirmedPaise = (int) AffiliateReportRow::whereIn('payout_status', ['confirmed', 'paid'])->sum('confirmed_commission_paise');

        $ownBrandGrossPaise = (int) PhysicalOrder::whereIn('status', ['allocated', 'dispatched'])->sum('total_paise');
        $ownBrandRefundsPaise = (int) PhysicalReturn::where('status', 'refunded')->sum('refund_paise');
        $ownBrandNetPaise = max(0, $ownBrandGrossPaise - $ownBrandRefundsPaise);

        return Inertia::render('Admin/Dashboard', [
            'metrics' => [
                'tenants_count' => Tenant::count(),
                'paid_orders_count' => Order::where('status', 'paid')->count(),
                'saas_mrr_paise' => $saasMrrPaise,
                'digital_net_sales_paise' => $digitalNetSalesPaise,
                'directory_annual_cash_paise' => $directoryAnnualCashPaise,
                'affiliate_estimated_paise' => $affiliateEstimatedPaise,
                'affiliate_confirmed_paise' => $affiliateConfirmedPaise,
                'own_brand_net_paise' => $ownBrandNetPaise,
                'pending_listings_count' => Listing::where('status', 'pending_review')->count(),
                'draft_posts_count' => DB::table('posts')->where('status', 'draft')->count(),
                'new_leads_count' => DB::table('demo_leads')->where('status', 'new')->count(),
                'expiring_lots_count' => InventoryLot::where('qa_status', 'released')->where('expires_on', '<=', now()->addDays(60)->toDateString())->count(),
                'active_recalls_count' => RecallCase::where('status', 'active')->count(),
            ],
            'featureFlags' => DB::table('feature_flags')->orderBy('key')->get(),
            'tenants' => Tenant::with('activeSubscription.plan:id,name,seat_limit,price_paise')->orderBy('legal_name')->get(),
            'plans' => Plan::orderBy('price_paise')->get(),
            'digitalProducts' => Product::orderByDesc('created_at')->get(),
            'affiliateProviders' => AffiliateProvider::orderBy('name')->get(),
            'affiliateOffers' => AffiliateOffer::with('provider:id,name')->orderByDesc('id')->get(),
            'affiliateReportRows' => AffiliateReportRow::with('provider:id,name')->orderByDesc('report_date')->limit(25)->get(),
            'brands' => Brand::orderBy('name')->get(),
            'warehouses' => Warehouse::orderBy('name')->get(),
            'physicalSkus' => PhysicalSku::with('brand:id,name')->orderByDesc('id')->get(),
            'inventoryLots' => InventoryLot::with(['sku:id,sku,title', 'warehouse:id,code,name'])->orderBy('expires_on')->get(),
            'physicalOrders' => PhysicalOrder::with(['sku:id,sku,title', 'lot:id,batch_number'])->orderByDesc('id')->limit(25)->get(),
            'physicalReturns' => PhysicalReturn::with('order:id,public_id,total_paise')->orderByDesc('id')->get(),
            'recallCases' => RecallCase::orderByDesc('id')->get(),
            'listings' => Listing::orderByDesc('created_at')->limit(25)->get(),
            'posts' => DB::table('posts')->orderByDesc('updated_at')->limit(25)->get(),
            'auditEvents' => AuditEvent::orderByDesc('created_at')->limit(30)->get(),
        ]);
    }

    public function toggleFeatureFlag(Request $request, int $id): RedirectResponse
    {
        $flag = DB::table('feature_flags')->where('id', $id)->first();
        abort_unless($flag !== null, 404);

        $newState = ! (bool) $flag->is_enabled;
        DB::table('feature_flags')->where('id', $id)->update([
            'is_enabled' => $newState,
            'updated_at' => now(),
        ]);

        AuditLogger::log('admin.feature_flag_toggled', $request->user()->id, null, 'feature_flag', $id, [
            'key' => $flag->key,
            'is_enabled' => $newState,
        ]);

        return back()->with('success', "Feature flag '{$flag->key}' set to ".($newState ? 'ENABLED' : 'DISABLED').'.');
    }

    public function storeDigitalProduct(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:300'],
            'price_inr' => ['required', 'numeric', 'min:1', 'max:100000'],
            'license_name' => ['required', 'string', 'max:120'],
            'rights_evidence' => ['required', 'string', 'max:255'],
        ]);

        $slug = Str::slug($data['title']).'-'.Str::lower(Str::random(4));
        $product = Product::create([
            'slug' => $slug,
            'category' => $data['category'],
            'title' => $data['title'],
            'summary' => $data['summary'],
            'description' => $data['summary'],
            'price_paise' => (int) round(((float) $data['price_inr']) * 100),
            'currency' => 'INR',
            'license_name' => $data['license_name'],
            'rights_evidence' => $data['rights_evidence'],
            'status' => 'published',
            'version_label' => '1.0',
        ]);

        AuditLogger::log('admin.digital_product_created', $request->user()->id, null, 'product', $product->id);

        return back()->with('success', "Digital product '{$product->title}' published.");
    }

    public function archiveDigitalProduct(Request $request, int $id): RedirectResponse
    {
        $product = Product::findOrFail($id);
        $newStatus = $product->status === 'archived' ? 'published' : 'archived';
        $product->update(['status' => $newStatus]);

        AuditLogger::log('admin.digital_product_status', $request->user()->id, null, 'product', $product->id, ['status' => $newStatus]);

        return back()->with('success', "Digital product '{$product->title}' marked {$newStatus}.");
    }

    public function storeAffiliateProvider(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:120'],
            'allowed_domain' => ['required', 'string', 'max:180'],
            'tracking_id' => ['nullable', 'string', 'max:80'],
            'disclosure_text' => ['required', 'string', 'max:300'],
        ]);

        $provider = AffiliateProvider::updateOrCreate(
            ['code' => Str::slug($data['code'], '_')],
            [
                'name' => $data['name'],
                'allowed_domain' => strtolower($data['allowed_domain']),
                'tracking_id' => $data['tracking_id'] ?? null,
                'disclosure_text' => $data['disclosure_text'],
                'is_enabled' => false,
            ]
        );

        AuditLogger::log('admin.affiliate_provider_saved', $request->user()->id, null, 'affiliate_provider', $provider->id);

        return back()->with('success', "Affiliate provider '{$provider->name}' saved (disabled until approved).");
    }

    public function toggleAffiliateProvider(Request $request, int $id): RedirectResponse
    {
        $provider = AffiliateProvider::findOrFail($id);
        $newState = ! $provider->is_enabled;
        $provider->update([
            'is_enabled' => $newState,
            'approved_at' => $newState ? now() : $provider->approved_at,
        ]);

        AuditLogger::log('admin.affiliate_provider_toggled', $request->user()->id, null, 'affiliate_provider', $provider->id, ['is_enabled' => $newState]);

        return back()->with('success', "Provider '{$provider->name}' ".($newState ? 'enabled' : 'disabled').'.');
    }

    public function storeAffiliateOffer(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'provider_id' => ['required', 'integer', 'exists:affiliate_providers,id'],
            'external_asin_or_id' => ['required', 'string', 'max:80'],
            'category' => ['required', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:200'],
            'editorial_summary' => ['required', 'string', 'max:1000'],
            'special_url' => ['required', 'url', 'max:500'],
            'status' => ['required', 'in:draft,approved,disabled'],
        ]);

        $provider = AffiliateProvider::findOrFail($data['provider_id']);
        $host = strtolower(parse_url($data['special_url'], PHP_URL_HOST) ?: '');
        $allowed = strtolower($provider->allowed_domain);
        if ($host === '' || ($host !== $allowed && ! str_ends_with($host, '.'.$allowed))) {
            return back()->with('error', "Special URL host ({$host}) must match provider allowed domain ({$allowed}).");
        }

        $offer = AffiliateOffer::create([
            ...$data,
            'slug' => Str::slug($data['title']).'-'.Str::lower(Str::random(4)),
            'last_checked_at' => now(),
        ]);

        AuditLogger::log('admin.affiliate_offer_created', $request->user()->id, null, 'affiliate_offer', $offer->id);

        return back()->with('success', "Affiliate offer '{$offer->title}' created.");
    }

    public function importAffiliateReport(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'provider_id' => ['required', 'integer', 'exists:affiliate_providers,id'],
            'csv_text' => ['required', 'string', 'max:50000'],
        ]);

        $lines = preg_split('/\r\n|\r|\n/', trim($data['csv_text']));
        $batchId = 'AFF-'.Str::upper(Str::random(8));
        $inserted = 0;
        $skipped = 0;

        DB::transaction(function () use ($lines, $data, $batchId, &$inserted, &$skipped) {
            foreach ($lines as $idx => $line) {
                if ($idx === 0 && str_contains(strtolower($line), 'external_row_key')) {
                    continue;
                }
                $cols = str_getcsv($line);
                $rowKey = trim((string) ($cols[0] ?? ''));
                $date = trim((string) ($cols[1] ?? now()->toDateString()));
                $estPaise = (int) round(((float) ($cols[2] ?? 0)) * 100);
                $confPaise = (int) round(((float) ($cols[3] ?? 0)) * 100);
                $status = strtolower(trim((string) ($cols[4] ?? 'estimated')));

                if ($rowKey === '' || ! in_array($status, ['estimated', 'confirmed', 'reversed', 'paid'], true)) {
                    continue;
                }

                $exists = AffiliateReportRow::where('provider_id', $data['provider_id'])
                    ->where('external_row_key', $rowKey)
                    ->exists();

                if ($exists) {
                    $skipped++;
                    continue;
                }

                AffiliateReportRow::create([
                    'provider_id' => $data['provider_id'],
                    'import_batch_id' => $batchId,
                    'external_row_key' => $rowKey,
                    'report_date' => $date,
                    'estimated_commission_paise' => $estPaise,
                    'confirmed_commission_paise' => $confPaise,
                    'payout_status' => $status,
                ]);
                $inserted++;
            }
        });

        AuditLogger::log('admin.affiliate_report_imported', $request->user()->id, null, 'affiliate_provider', (int) $data['provider_id'], [
            'batch_id' => $batchId,
            'inserted' => $inserted,
            'skipped_duplicates' => $skipped,
        ]);

        return back()->with('success', "Affiliate report imported: {$inserted} new row(s), {$skipped} duplicate(s) skipped.");
    }

    public function storePhysicalSku(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:160'],
            'sku' => ['required', 'string', 'max:60'],
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:personal_care,nutraceutical,medical_device,otc'],
            'manufacturer_name' => ['required', 'string', 'max:180'],
            'legal_seller_name' => ['required', 'string', 'max:180'],
            'licence_number' => ['nullable', 'string', 'max:120'],
            'licence_expires_at' => ['nullable', 'date'],
            'pack_size' => ['required', 'string', 'max:80'],
            'ingredients_or_specs' => ['required', 'string', 'max:2000'],
            'warnings' => ['required', 'string', 'max:1000'],
            'mrp_inr' => ['required', 'numeric', 'min:1'],
            'sale_price_inr' => ['required', 'numeric', 'min:1'],
        ]);

        $brand = Brand::firstOrCreate(
            ['slug' => Str::slug($data['brand_name'])],
            ['name' => $data['brand_name'], 'legal_owner' => $data['legal_seller_name'], 'is_active' => true]
        );

        $sku = PhysicalSku::create([
            'brand_id' => $brand->id,
            'sku' => strtoupper($data['sku']),
            'slug' => Str::slug($data['title']).'-'.Str::lower(Str::random(4)),
            'title' => $data['title'],
            'category' => $data['category'],
            'manufacturer_name' => $data['manufacturer_name'],
            'legal_seller_name' => $data['legal_seller_name'],
            'licence_number' => $data['licence_number'] ?? null,
            'licence_expires_at' => $data['licence_expires_at'] ?? null,
            'pack_size' => $data['pack_size'],
            'ingredients_or_specs' => $data['ingredients_or_specs'],
            'warnings' => $data['warnings'],
            'mrp_paise' => (int) round(((float) $data['mrp_inr']) * 100),
            'sale_price_paise' => (int) round(((float) $data['sale_price_inr']) * 100),
            'compliance_status' => 'submitted',
            'submitted_by_user_id' => $request->user()->id,
        ]);

        AuditLogger::log('admin.physical_sku_submitted', $request->user()->id, null, 'physical_sku', $sku->id);

        return back()->with('success', "Physical SKU '{$sku->sku}' submitted for independent compliance review.");
    }

    public function reviewPhysicalSku(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['compliance_status' => ['required', 'in:approved,rejected,blocked']]);
        $sku = PhysicalSku::findOrFail($id);

        if ($data['compliance_status'] === 'approved' && $sku->submitted_by_user_id === $request->user()->id) {
            return back()->with('error', 'Compliance separation rule: submitter cannot self-approve SKU.');
        }

        $sku->update([
            'compliance_status' => $data['compliance_status'],
            'compliance_reviewer_id' => $request->user()->id,
            'approved_at' => $data['compliance_status'] === 'approved' ? now() : null,
        ]);

        AuditLogger::log('admin.physical_sku_reviewed', $request->user()->id, null, 'physical_sku', $sku->id, [
            'compliance_status' => $data['compliance_status'],
        ]);

        return back()->with('success', "SKU '{$sku->sku}' compliance updated to {$data['compliance_status']}.");
    }

    public function intakeInventoryLot(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'physical_sku_id' => ['required', 'integer', 'exists:physical_skus,id'],
            'warehouse_code' => ['required', 'string', 'max:40'],
            'warehouse_name' => ['required', 'string', 'max:140'],
            'batch_number' => ['required', 'string', 'max:80'],
            'expires_on' => ['required', 'date', 'after:today'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
        ]);

        $warehouse = Warehouse::firstOrCreate(
            ['code' => strtoupper($data['warehouse_code'])],
            ['name' => $data['warehouse_name'], 'city' => 'Chandigarh', 'state' => 'Chandigarh', 'is_active' => true]
        );

        $lot = DB::transaction(function () use ($data, $warehouse, $request) {
            $lot = InventoryLot::create([
                'physical_sku_id' => $data['physical_sku_id'],
                'warehouse_id' => $warehouse->id,
                'batch_number' => strtoupper($data['batch_number']),
                'expires_on' => $data['expires_on'],
                'qa_status' => 'quarantine',
                'qty_available' => (int) $data['quantity'],
            ]);

            InventoryMovement::create([
                'inventory_lot_id' => $lot->id,
                'movement_type' => 'received',
                'quantity_delta' => (int) $data['quantity'],
                'reference_type' => 'admin_intake',
                'reference_id' => $lot->id,
                'actor_user_id' => $request->user()->id,
                'created_at' => now(),
            ]);

            return $lot;
        });

        AuditLogger::log('admin.lot_received', $request->user()->id, null, 'inventory_lot', $lot->id);

        return back()->with('success', "Lot '{$lot->batch_number}' received in quarantine pending QA release.");
    }

    public function releaseInventoryLot(Request $request, int $id): RedirectResponse
    {
        $lot = InventoryLot::findOrFail($id);
        abort_if($lot->qa_status === 'recalled', 409, 'Recalled lots cannot be released.');

        $lot->update(['qa_status' => 'released']);
        InventoryMovement::create([
            'inventory_lot_id' => $lot->id,
            'movement_type' => 'released',
            'quantity_delta' => 0,
            'reference_type' => 'qa_release',
            'reference_id' => $lot->id,
            'actor_user_id' => $request->user()->id,
            'created_at' => now(),
        ]);

        AuditLogger::log('admin.lot_released', $request->user()->id, null, 'inventory_lot', $lot->id);

        return back()->with('success', "Lot '{$lot->batch_number}' released for FEFO allocation.");
    }

    public function triggerRecall(Request $request, int $lotId, InventoryFulfilmentService $service): RedirectResponse
    {
        $data = $request->validate(['reason' => ['required', 'string', 'min:5', 'max:500']]);
        $lot = InventoryLot::with('sku')->findOrFail($lotId);
        $recall = $service->initiateRecall($lot->sku, $lot, $data['reason'], $request->user());

        return back()->with('success', "Recall #{$recall->id} initiated for batch '{$lot->batch_number}'.");
    }

    public function reviewPhysicalReturn(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:inspected,refunded,rejected'],
            'qa_disposition' => ['required', 'in:quarantine_destroy,restock_approved'],
        ]);

        $ret = PhysicalReturn::with('order')->findOrFail($id);
        $ret->update([
            'status' => $data['status'],
            'qa_disposition' => $data['qa_disposition'],
            'refund_paise' => $data['status'] === 'refunded' ? $ret->order->total_paise : $ret->refund_paise,
            'reviewed_by_user_id' => $request->user()->id,
        ]);

        AuditLogger::log('admin.physical_return_reviewed', $request->user()->id, null, 'physical_return', $ret->id, $data);

        return back()->with('success', "Return #{$ret->id} updated ({$data['status']} / {$data['qa_disposition']}).");
    }

    public function reviewListing(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:approved,rejected,suspended'],
            'tier' => ['required', 'in:basic,verified,featured'],
            'verified_scope' => ['nullable', 'string', 'max:255'],
        ]);

        $listing = Listing::findOrFail($id);
        $listing->update([
            'status' => $data['status'],
            'tier' => $data['tier'],
            'is_sponsored' => $data['tier'] === 'featured',
            'verified_scope' => $data['verified_scope'] ?? $listing->verified_scope,
            'verified_expires_at' => in_array($data['tier'], ['verified', 'featured'], true) ? now()->addYear() : null,
            'verified_by_user_id' => $request->user()->id,
        ]);

        AuditLogger::log('admin.listing_reviewed', $request->user()->id, null, 'listing', $listing->id, ['status' => $data['status']]);

        return back()->with('success', 'Listing moderation updated.');
    }

    public function publishPost(Request $request, int $id): RedirectResponse
    {
        $post = DB::table('posts')->where('id', $id)->first();
        abort_unless($post !== null, 404);
        abort_if(empty($post->body), 422, 'Cannot publish a draft post with an empty body.');

        DB::table('posts')->where('id', $id)->update([
            'status' => 'published',
            'reviewer_name' => $request->user()->name,
            'published_at' => now(),
            'last_reviewed_at' => now(),
            'updated_at' => now(),
        ]);

        AuditLogger::log('admin.post_published', $request->user()->id, null, 'post', $id);

        return back()->with('success', 'Article published.');
    }
}

<?php

namespace Tests\Feature;

use App\Domain\Affiliate\Models\AffiliateProvider;
use App\Domain\Affiliate\Models\AffiliateReportRow;
use App\Domain\Commerce\Models\Product;
use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Inventory\Models\InventoryLot;
use App\Domain\Support\FeatureFlag;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class Phase11UnifiedAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_non_admin_is_denied_on_unified_admin_endpoints(): void
    {
        $owner = User::where('email', 'owner@chandigarhpharma.demo')->firstOrFail();

        $this->actingAs($owner)->get('/admin')->assertForbidden();
        $this->actingAs($owner)->post('/admin/digital-products', ['title' => 'X'])->assertForbidden();
        $this->actingAs($owner)->post('/admin/own-brands/skus', ['sku' => 'X'])->assertForbidden();
    }

    public function test_admin_feature_flags_affiliate_report_import_and_digital_archive(): void
    {
        $admin = User::where('email', 'admin@healthcaremall.in')->firstOrFail();
        $flagId = DB::table('feature_flags')->where('key', 'own_brands_checkout')->value('id');

        // Toggle feature flag on then off
        $this->actingAs($admin)->post("/admin/feature-flags/{$flagId}/toggle")->assertRedirect();
        $this->assertTrue(FeatureFlag::enabled('own_brands_checkout'));

        $this->actingAs($admin)->post("/admin/feature-flags/{$flagId}/toggle")->assertRedirect();
        $this->assertFalse(FeatureFlag::enabled('own_brands_checkout'));

        // Affiliate offer domain mismatch rejected
        $provider = AffiliateProvider::where('code', 'amazon_in')->firstOrFail();
        $this->actingAs($admin)->post('/admin/affiliate/offers', [
            'provider_id' => $provider->id,
            'external_asin_or_id' => 'BAD1',
            'category' => 'Vitamins',
            'title' => 'Invalid Domain Offer',
            'editorial_summary' => 'Test summary',
            'special_url' => 'https://evil-domain.example/item',
            'status' => 'approved',
        ])->assertSessionHas('error');

        // Idempotent CSV report import (2nd import skips duplicates)
        $csv = "external_row_key,report_date,estimated_inr,confirmed_inr,payout_status\nROW-101,2026-12-25,250,250,confirmed\nROW-102,2026-12-25,100,0,reversed";
        $this->actingAs($admin)->post('/admin/affiliate/reports/import', [
            'provider_id' => $provider->id,
            'csv_text' => $csv,
        ])->assertSessionHas('success');

        $this->actingAs($admin)->post('/admin/affiliate/reports/import', [
            'provider_id' => $provider->id,
            'csv_text' => $csv,
        ])->assertSessionHas('success');

        $this->assertSame(2, AffiliateReportRow::count());

        // Digital product publish + safe archive
        $this->actingAs($admin)->post('/admin/digital-products', [
            'title' => 'Pharma Field SOP Pack',
            'category' => 'SOPs',
            'summary' => 'Synthetic SOP pack for testing.',
            'price_inr' => 499,
            'license_name' => 'Single-Company License',
            'rights_evidence' => 'First-party asset',
        ])->assertRedirect();

        $prod = Product::where('title', 'Pharma Field SOP Pack')->firstOrFail();
        $this->actingAs($admin)->post("/admin/digital-products/{$prod->id}/archive")->assertRedirect();
        $this->assertSame('archived', $prod->fresh()->status);
    }

    public function test_admin_own_brands_sku_compliance_lot_release_and_recall(): void
    {
        $admin = User::where('email', 'admin@healthcaremall.in')->firstOrFail();
        $reviewer2 = User::factory()->create(['is_platform_admin' => true, 'status' => 'active']);

        // Admin submits SKU
        $this->actingAs($admin)->post('/admin/own-brands/skus', [
            'brand_name' => 'HCM Wellness',
            'sku' => 'HCM-SKIN-09',
            'title' => 'Hydrating Aloe Gel (Demo)',
            'category' => 'personal_care',
            'manufacturer_name' => 'Demo Labs',
            'legal_seller_name' => 'HealthcareMall Demo',
            'pack_size' => '100g',
            'ingredients_or_specs' => 'Aloe Vera, Glycerin',
            'warnings' => 'External use only.',
            'mrp_inr' => 299,
            'sale_price_inr' => 249,
        ])->assertRedirect();

        $sku = PhysicalSku::where('sku', 'HCM-SKIN-09')->firstOrFail();

        // Same user cannot self-approve
        $this->actingAs($admin)->post("/admin/own-brands/skus/{$sku->id}/review", [
            'compliance_status' => 'approved',
        ])->assertSessionHas('error');
        $this->assertSame('submitted', $sku->fresh()->compliance_status);

        // Distinct reviewer approves
        $this->actingAs($reviewer2)->post("/admin/own-brands/skus/{$sku->id}/review", [
            'compliance_status' => 'approved',
        ])->assertRedirect();
        $this->assertSame('approved', $sku->fresh()->compliance_status);

        // Intake lot in quarantine -> QA release -> Recall freeze
        $this->actingAs($admin)->post('/admin/own-brands/lots', [
            'physical_sku_id' => $sku->id,
            'warehouse_code' => 'WH-CHD',
            'warehouse_name' => 'Chandigarh Hub',
            'batch_number' => 'LOT-2026-A',
            'expires_on' => now()->addYear()->toDateString(),
            'quantity' => 25,
        ])->assertRedirect();

        $lot = InventoryLot::where('batch_number', 'LOT-2026-A')->firstOrFail();
        $this->assertSame('quarantine', $lot->qa_status);

        $this->actingAs($reviewer2)->post("/admin/own-brands/lots/{$lot->id}/release")->assertRedirect();
        $this->assertSame('released', $lot->fresh()->qa_status);

        $this->actingAs($reviewer2)->post("/admin/own-brands/lots/{$lot->id}/recall", [
            'reason' => 'Packaging seal check',
        ])->assertRedirect();
        $this->assertSame('recalled', $lot->fresh()->qa_status);
    }
}

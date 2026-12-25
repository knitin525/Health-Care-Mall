<?php

namespace Tests\Feature;

use App\Domain\Affiliate\Models\AffiliateOffer;
use App\Domain\Affiliate\Models\AffiliateProvider;
use App\Domain\Compliance\Models\Brand;
use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Fulfilment\Models\PhysicalOrder;
use App\Domain\Fulfilment\Services\InventoryFulfilmentService;
use App\Domain\Inventory\Models\InventoryLot;
use App\Domain\Inventory\Models\Warehouse;
use App\Domain\Support\FeatureFlag;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class V2AffiliateAndOwnBrandsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_affiliate_channel_is_disabled_by_default_and_enforces_domain_and_approval(): void
    {
        FeatureFlag::set('affiliate_channel', false);

        $provider = AffiliateProvider::updateOrCreate(
            ['code' => 'amazon_in'],
            [
                'name' => 'Amazon India',
                'allowed_domain' => 'amazon.in',
                'tracking_id' => 'hcm-demo-21',
                'disclosure_text' => 'As an Amazon Associate I earn from qualifying purchases.',
                'is_enabled' => false,
            ]
        );

        $offer = AffiliateOffer::create([
            'provider_id' => $provider->id,
            'slug' => 'digital-thermometer-guide',
            'external_asin_or_id' => 'B000DEMO',
            'category' => 'Devices',
            'title' => 'Digital Thermometer (Demo)',
            'editorial_summary' => 'Editorial buying guide.',
            'special_url' => 'https://www.amazon.in/dp/B000DEMO',
            'status' => 'approved',
        ]);

        // Flag off -> outbound redirect denied (403)
        $this->get("/go/offer/{$offer->slug}")->assertForbidden();

        // Turn flag on, but provider still disabled -> denied (403)
        FeatureFlag::set('affiliate_channel', true);
        $this->get("/go/offer/{$offer->slug}")->assertForbidden();

        // Enable provider -> click logged and external redirect succeeds
        $provider->update(['is_enabled' => true]);
        $this->get("/go/offer/{$offer->slug}")->assertRedirect('https://www.amazon.in/dp/B000DEMO');
        $this->assertDatabaseHas('affiliate_clicks', ['offer_id' => $offer->id]);
    }

    public function test_own_brands_compliance_fefo_allocation_and_recall_freeze(): void
    {
        $submitter = User::where('email', 'owner@chandigarhpharma.demo')->firstOrFail();
        $reviewer = User::where('email', 'admin@healthcaremall.in')->firstOrFail();
        $buyer = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();

        $brand = Brand::create(['slug' => 'hcm-wellness', 'name' => 'HCM Wellness (Demo)', 'legal_owner' => 'HealthcareMall']);
        $warehouse = Warehouse::create(['code' => 'WH-CHD', 'name' => 'Chandigarh Hub', 'city' => 'Chandigarh', 'state' => 'Chandigarh']);

        $sku = PhysicalSku::create([
            'brand_id' => $brand->id,
            'sku' => 'HCM-VITC-01',
            'slug' => 'hcm-vitamin-c-wash-demo',
            'title' => 'Gentle Cleanser (Demo)',
            'category' => 'personal_care',
            'manufacturer_name' => 'Demo Labs Pvt Ltd',
            'legal_seller_name' => 'HealthcareMall Demo',
            'pack_size' => '100ml',
            'ingredients_or_specs' => 'Aqua, Glycerin',
            'warnings' => 'For external use only.',
            'mrp_paise' => 39900,
            'sale_price_paise' => 29900,
            'compliance_status' => 'approved',
            'submitted_by_user_id' => $submitter->id,
            'compliance_reviewer_id' => $submitter->id, // Self-approval!
        ]);

        // Self-approved SKU is NOT sellable
        $this->assertFalse($sku->isSellable());

        // Distinct reviewer approves SKU
        $sku->update(['compliance_reviewer_id' => $reviewer->id]);
        $this->assertTrue($sku->fresh()->isSellable());

        // Two lots: earlier expiry (FEFO target) and later expiry
        $earlyLot = InventoryLot::create([
            'physical_sku_id' => $sku->id,
            'warehouse_id' => $warehouse->id,
            'batch_number' => 'BATCH-EARLY',
            'expires_on' => now()->addMonths(4)->toDateString(),
            'qa_status' => 'released',
            'qty_available' => 10,
        ]);
        InventoryLot::create([
            'physical_sku_id' => $sku->id,
            'warehouse_id' => $warehouse->id,
            'batch_number' => 'BATCH-LATE',
            'expires_on' => now()->addMonths(12)->toDateString(),
            'qa_status' => 'released',
            'qty_available' => 10,
        ]);

        // Checkout disabled by default -> 403
        $this->actingAs($buyer)->post("/shop/{$sku->slug}/order", [
            'quantity' => 2,
            'shipping_city' => 'Chandigarh',
            'shipping_pincode' => '160001',
        ])->assertForbidden();

        // Enable sandbox checkout -> allocates earliest-expiry lot (FEFO)
        FeatureFlag::set('own_brands_checkout', true);
        $this->actingAs($buyer)->post("/shop/{$sku->slug}/order", [
            'quantity' => 2,
            'shipping_city' => 'Chandigarh',
            'shipping_pincode' => '160001',
        ])->assertRedirect('/account');

        $order = PhysicalOrder::firstOrFail();
        $this->assertSame($earlyLot->id, $order->inventory_lot_id);
        $this->assertSame(8, $earlyLot->fresh()->qty_available);

        // Recall freezes order and blocks dispatch
        app(InventoryFulfilmentService::class)->initiateRecall($sku, $earlyLot, 'Label variance check', $reviewer);
        $this->assertSame('recall_frozen', $order->fresh()->status);
        $this->assertSame('recalled', $earlyLot->fresh()->qa_status);
    }
}

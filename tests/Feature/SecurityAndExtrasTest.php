<?php

namespace Tests\Feature;

use App\Domain\Identity\Services\TotpService;
use App\Domain\Pharma\Models\Expense;
use App\Domain\Pharma\Models\ExpenseFile;
use App\Domain\Pharma\Models\ProductMaster;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SecurityAndExtrasTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_security_headers_and_canonical_tag_are_present(): void
    {
        $response = $this->get('/');
        $response->assertOk();
        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->assertNotNull($response->headers->get('Content-Security-Policy'));
        $response->assertSee('<link rel="canonical"', false);
    }

    public function test_mfa_enrollment_challenge_and_admin_gate(): void
    {
        $admin = User::where('email', 'admin@healthcaremall.in')->firstOrFail();
        $totp = new TotpService();
        $secret = $totp->generateSecret();

        $admin->update([
            'mfa_secret' => Crypt::encryptString($secret),
            'mfa_enabled' => true,
            'mfa_confirmed_at' => now(),
        ]);

        // Unverified MFA session redirects to challenge
        $this->actingAs($admin)->get('/admin')->assertRedirect('/mfa/challenge');

        // Invalid code fails
        $this->actingAs($admin)->post('/mfa/challenge', ['code' => '000000'])->assertSessionHasErrors('code');

        // Valid TOTP code unlocks /admin
        $validCode = $totp->getCode($secret);
        $this->actingAs($admin)
            ->followingRedirects()
            ->post('/mfa/challenge', ['code' => $validCode])
            ->assertOk();
    }

    public function test_expense_receipt_upload_and_cross_tenant_isolation(): void
    {
        Storage::fake('local');
        $mrA = User::where('email', 'mr@chandigarhpharma.demo')->firstOrFail();
        $ownerB = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();

        $receipt = UploadedFile::fake()->create('bill.pdf', 120, 'application/pdf');

        $this->actingAs($mrA)->post('/app/chandigarh-pharma/expenses', [
            'expense_date' => '2026-12-24',
            'category' => 'travel',
            'amount_inr' => 350,
            'receipt' => $receipt,
        ])->assertRedirect();

        $expenseFile = ExpenseFile::firstOrFail();
        Storage::disk('local')->assertExists($expenseFile->storage_key);

        // Tenant A member can download receipt
        $this->actingAs($mrA)->get("/app/chandigarh-pharma/expenses/files/{$expenseFile->id}")->assertOk();

        // Tenant B owner cannot access Tenant A's receipt
        $this->actingAs($ownerB)->get("/app/chandigarh-pharma/expenses/files/{$expenseFile->id}")->assertForbidden();
        $this->actingAs($ownerB)->get("/app/apex-medtech/expenses/files/{$expenseFile->id}")->assertNotFound();
    }

    public function test_product_master_and_rest_api_v1_endpoints(): void
    {
        $ownerA = User::where('email', 'owner@chandigarhpharma.demo')->firstOrFail();
        $ownerB = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();

        $this->actingAs($ownerA)->post('/app/chandigarh-pharma/products', [
            'sku' => 'hcm-001',
            'name' => 'Amoxycare 625',
            'category' => 'Antibiotics',
            'approved_material_ref' => 'VA-2026-09',
        ])->assertRedirect();

        $this->assertDatabaseHas('product_masters', ['sku' => 'HCM-001', 'name' => 'Amoxycare 625']);

        // Public API v1
        $this->getJson('/api/v1/plans')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/v1/products')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/v1/listings')->assertOk()->assertJsonCount(1, 'data');

        // Scoped API v1
        $this->actingAs($ownerA)->getJson('/api/v1/tenants/chandigarh-pharma/contacts')->assertOk();
        $this->actingAs($ownerB)->getJson('/api/v1/tenants/chandigarh-pharma/contacts')->assertForbidden();
    }

    public function test_non_admin_login_ignores_stale_intended_admin_url(): void
    {
        $this->get('/admin')->assertRedirect('/login');

        $this->post('/login', [
            'email' => 'owner@chandigarhpharma.demo',
            'password' => 'DemoPass#2026',
        ])->assertRedirect('/app/chandigarh-pharma');
    }
}

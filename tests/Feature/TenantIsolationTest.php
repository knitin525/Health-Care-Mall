<?php

namespace Tests\Feature;

use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Dcr;
use App\Domain\Tenancy\Models\Membership;
use App\Domain\Tenancy\Models\Tenant;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_cross_tenant_workspace_and_direct_id_access_are_denied(): void
    {
        $ownerB = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();
        $mrA = User::where('email', 'mr@chandigarhpharma.demo')->firstOrFail();
        $tenantA = Tenant::where('slug', 'chandigarh-pharma')->firstOrFail();
        $mMrA = Membership::where('tenant_id', $tenantA->id)->where('user_id', $mrA->id)->firstOrFail();

        $contactA = Contact::create([
            'tenant_id' => $tenantA->id,
            'name' => 'Dr. Tenant A Only',
            'contact_type' => 'hcp',
            'city' => 'Chandigarh',
        ]);

        $dcrA = Dcr::create([
            'tenant_id' => $tenantA->id,
            'membership_id' => $mMrA->id,
            'report_date' => '2026-12-24',
            'status' => 'submitted',
            'version' => 1,
        ]);

        // Owner of Tenant B cannot access Tenant A routes
        $this->actingAs($ownerB)->get('/app/chandigarh-pharma')->assertForbidden();
        $this->actingAs($ownerB)->get('/app/chandigarh-pharma/contacts')->assertForbidden();
        $this->actingAs($ownerB)->get('/app/chandigarh-pharma/reports/dcrs.csv')->assertForbidden();

        // Owner of Tenant B cannot approve Tenant A's DCR even on Tenant B's URL (scoped 404)
        $this->actingAs($ownerB)->post("/app/apex-medtech/dcrs/{$dcrA->id}/approve")->assertNotFound();
        $this->actingAs($ownerB)->post('/app/apex-medtech/tour-plans', [
            'plan_date' => '2026-12-25',
            'contact_id' => $contactA->id,
            'purpose' => 'Cross-tenant probe',
        ])->assertNotFound();
    }

    public function test_suspended_membership_and_role_restrictions_are_enforced(): void
    {
        $mrA = User::where('email', 'mr@chandigarhpharma.demo')->firstOrFail();
        $tenantA = Tenant::where('slug', 'chandigarh-pharma')->firstOrFail();
        $mMrA = Membership::where('tenant_id', $tenantA->id)->where('user_id', $mrA->id)->firstOrFail();

        // MR cannot access team management or approve DCRs
        $this->actingAs($mrA)->get('/app/chandigarh-pharma/team')->assertForbidden();

        $dcr = Dcr::create([
            'tenant_id' => $tenantA->id,
            'membership_id' => $mMrA->id,
            'report_date' => '2026-12-24',
            'status' => 'submitted',
            'version' => 1,
        ]);
        $this->actingAs($mrA)->post("/app/chandigarh-pharma/dcrs/{$dcr->id}/approve")->assertForbidden();

        // Suspend MR membership -> immediate denial
        $mMrA->update(['status' => 'suspended']);
        $this->actingAs($mrA)->get('/app/chandigarh-pharma')->assertForbidden();
    }

    public function test_seat_limit_blocks_invites_beyond_plan_limit(): void
    {
        $ownerB = User::where('email', 'owner@apexmedtech.demo')->firstOrFail();
        // Apex MedTech is on Starter (5 seats, 1 currently used). Invite 4 more -> 5/5 ok, 6th blocked.
        for ($i = 1; $i <= 4; $i++) {
            $this->actingAs($ownerB)->post('/app/apex-medtech/team', [
                'name' => "Rep {$i}",
                'email' => "rep{$i}@apexmedtech.demo",
                'role' => 'mr',
            ])->assertRedirect();
        }

        $response = $this->actingAs($ownerB)->post('/app/apex-medtech/team', [
            'name' => 'Rep 5 Over Limit',
            'email' => 'rep5@apexmedtech.demo',
            'role' => 'mr',
        ]);
        $response->assertSessionHas('error');
        $this->assertDatabaseMissing('users', ['email' => 'rep5@apexmedtech.demo']);
    }
}

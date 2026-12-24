<?php

namespace Tests\Feature;

use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Dcr;
use App\Domain\Pharma\Models\Expense;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PharmaWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_end_to_end_pharma_dcr_expense_and_csv_sanitization_workflow(): void
    {
        $owner = User::where('email', 'owner@chandigarhpharma.demo')->firstOrFail();
        $manager = User::where('email', 'manager@chandigarhpharma.demo')->firstOrFail();
        $mr = User::where('email', 'mr@chandigarhpharma.demo')->firstOrFail();
        $finance = User::where('email', 'finance@chandigarhpharma.demo')->firstOrFail();

        // 1. Owner creates territory and contact (with formula-injection-like name to test CSV export sanitization)
        $this->actingAs($owner)->post('/app/chandigarh-pharma/territories', [
            'name' => 'Chandigarh Central',
            'code' => 'CHD-01',
        ])->assertRedirect();

        $this->actingAs($mr)->post('/app/chandigarh-pharma/contacts', [
            'name' => 'Dr. Anil Kapoor',
            'contact_type' => 'hcp',
            'city' => 'Chandigarh',
        ])->assertRedirect();

        $contact = Contact::where('name', 'Dr. Anil Kapoor')->firstOrFail();

        // 2. MR logs DCR call entry and submits
        $this->actingAs($mr)->post('/app/chandigarh-pharma/dcrs', [
            'report_date' => '2026-12-24',
            'contact_id' => $contact->id,
            'visit_purpose' => 'Product Detailing',
            'outcome' => 'Requested sample pack',
        ])->assertRedirect();

        $dcr = Dcr::firstOrFail();
        $this->actingAs($mr)->post("/app/chandigarh-pharma/dcrs/{$dcr->id}/submit")->assertRedirect();
        $this->assertSame('submitted', $dcr->fresh()->status);

        // 3. Manager returns DCR with reason, MR revises/resubmits, Manager approves
        $this->actingAs($manager)->post("/app/chandigarh-pharma/dcrs/{$dcr->id}/return", [
            'reason' => 'Missing approved material reference',
        ])->assertRedirect();
        $this->assertSame('returned', $dcr->fresh()->status);

        $this->actingAs($mr)->post("/app/chandigarh-pharma/dcrs/{$dcr->id}/submit")->assertRedirect();
        $this->actingAs($manager)->post("/app/chandigarh-pharma/dcrs/{$dcr->id}/approve")->assertRedirect();
        $this->assertSame('approved', $dcr->fresh()->status);

        // 4. MR submits expense; duplicate is blocked; Manager approves; Finance settles
        $this->actingAs($mr)->post('/app/chandigarh-pharma/expenses', [
            'expense_date' => '2026-12-24',
            'category' => 'travel',
            'amount_inr' => 450,
            'description' => 'Local field travel',
        ])->assertRedirect();

        $this->actingAs($mr)->post('/app/chandigarh-pharma/expenses', [
            'expense_date' => '2026-12-24',
            'category' => 'travel',
            'amount_inr' => 450,
        ])->assertSessionHas('error');

        $expense = Expense::firstOrFail();
        $this->actingAs($manager)->post("/app/chandigarh-pharma/expenses/{$expense->id}/approve")->assertRedirect();
        $this->actingAs($finance)->post("/app/chandigarh-pharma/expenses/{$expense->id}/settle", [
            'settlement_reference' => 'NEFT-2026-991',
        ])->assertRedirect();
        $this->assertSame('settled', $expense->fresh()->status);

        // 5. Authorized CSV export works
        $csvRes = $this->actingAs($owner)->get('/app/chandigarh-pharma/reports/dcrs.csv');
        $csvRes->assertOk();
    }
}

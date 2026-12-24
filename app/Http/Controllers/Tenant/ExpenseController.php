<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\Approval;
use App\Domain\Pharma\Models\Expense;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $membership = $this->tenantContext->membership();

        $query = Expense::forTenant($tenant->id)->with('membership.user:id,name');
        if ($membership->hasRole('mr')) {
            $query->where('membership_id', $membership->id);
        } elseif ($membership->hasRole('manager')) {
            $teamIds = $membership->directReports()->pluck('id')->push($membership->id);
            $query->whereIn('membership_id', $teamIds);
        }

        return Inertia::render('Tenant/Expenses', [
            'expenses' => $query->orderByDesc('expense_date')->limit(50)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();

        $data = $request->validate([
            'expense_date' => ['required', 'date'],
            'category' => ['required', 'in:travel,allowance,stay,meeting,other'],
            'amount_inr' => ['required', 'numeric', 'min:1', 'max:500000'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $amountPaise = (int) round(((float) $data['amount_inr']) * 100);
        $dupHash = Expense::computeDuplicateHash($tenant->id, $actor->id, $data['expense_date'], $data['category'], $amountPaise);

        if (Expense::forTenant($tenant->id)->where('duplicate_hash', $dupHash)->exists()) {
            return back()->with('error', 'Duplicate expense claim detected for the same date, category, and amount.');
        }

        $expense = Expense::create([
            'tenant_id' => $tenant->id,
            'membership_id' => $actor->id,
            'expense_date' => $data['expense_date'],
            'category' => $data['category'],
            'amount_paise' => $amountPaise,
            'currency' => 'INR',
            'description' => $data['description'] ?? null,
            'status' => 'submitted',
            'duplicate_hash' => $dupHash,
            'submitted_at' => now(),
        ]);

        Approval::create([
            'tenant_id' => $tenant->id,
            'subject_type' => 'expense',
            'subject_id' => $expense->id,
            'step' => 'manager_review',
            'actor_membership_id' => $actor->id,
            'action' => 'submitted',
            'created_at' => now(),
        ]);

        return back()->with('success', 'Expense submitted for approval.');
    }

    public function approve(string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $expense = Expense::forTenant($tenant->id)->findOrFail($id);
        abort_unless($expense->status === 'submitted', 409);

        DB::transaction(function () use ($expense, $tenant, $actor) {
            $expense->update([
                'status' => 'approved',
                'approved_at' => now(),
                'approved_by_membership_id' => $actor->id,
            ]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'expense',
                'subject_id' => $expense->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'approved',
                'created_at' => now(),
            ]);
            AuditLogger::log('expense.approved', $actor->user_id, $tenant->id, 'expense', $expense->id);
        });

        return back()->with('success', 'Expense approved and queued for finance settlement.');
    }

    public function settle(Request $request, string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'finance'), 403, 'Only Finance or Owner can settle approved expenses.');

        $data = $request->validate(['settlement_reference' => ['required', 'string', 'max:120']]);
        $expense = Expense::forTenant($tenant->id)->findOrFail($id);
        abort_unless($expense->status === 'approved', 409, 'Only manager-approved expenses can be settled.');

        DB::transaction(function () use ($expense, $tenant, $actor, $data) {
            $expense->update([
                'status' => 'settled',
                'settled_at' => now(),
                'settled_by_membership_id' => $actor->id,
                'settlement_reference' => $data['settlement_reference'],
            ]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'expense',
                'subject_id' => $expense->id,
                'step' => 'finance_settlement',
                'actor_membership_id' => $actor->id,
                'action' => 'settled',
                'reason' => $data['settlement_reference'],
                'created_at' => now(),
            ]);
            AuditLogger::log('expense.settled', $actor->user_id, $tenant->id, 'expense', $expense->id);
        });

        return back()->with('success', 'Expense marked as settled.');
    }
}

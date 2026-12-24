<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\Approval;
use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\TourItem;
use App\Domain\Pharma\Models\TourPlan;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TourPlanController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $membership = $this->tenantContext->membership();

        $query = TourPlan::forTenant($tenant->id)->with(['membership.user:id,name', 'items.contact:id,name,city']);
        if ($membership->hasRole('mr')) {
            $query->where('membership_id', $membership->id);
        } elseif ($membership->hasRole('manager')) {
            $teamIds = $membership->directReports()->pluck('id')->push($membership->id);
            $query->whereIn('membership_id', $teamIds);
        }

        return Inertia::render('Tenant/TourPlans', [
            'tourPlans' => $query->orderByDesc('plan_date')->limit(50)->get(),
            'contacts' => Contact::forTenant($tenant->id)->where('is_active', true)->orderBy('name')->get(['id', 'name', 'city']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();

        $data = $request->validate([
            'plan_date' => ['required', 'date'],
            'contact_id' => ['required', 'integer'],
            'purpose' => ['required', 'string', 'max:160'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        Contact::forTenant($tenant->id)->findOrFail($data['contact_id']);

        DB::transaction(function () use ($tenant, $actor, $data) {
            $plan = TourPlan::forTenant($tenant->id)
                ->where('membership_id', $actor->id)
                ->where('plan_date', $data['plan_date'])
                ->latest('version')
                ->first();

            if (! $plan || $plan->status === 'approved') {
                $nextVer = $plan ? $plan->version + 1 : 1;
                $plan = TourPlan::create([
                    'tenant_id' => $tenant->id,
                    'membership_id' => $actor->id,
                    'plan_date' => $data['plan_date'],
                    'status' => 'draft',
                    'version' => $nextVer,
                ]);
            }

            $seq = $plan->items()->count() + 1;
            TourItem::create([
                'tenant_id' => $tenant->id,
                'tour_plan_id' => $plan->id,
                'contact_id' => $data['contact_id'],
                'sequence' => $seq,
                'purpose' => $data['purpose'],
                'notes' => $data['notes'] ?? null,
            ]);
        });

        return back()->with('success', 'Tour plan item added.');
    }

    public function submit(string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        $plan = TourPlan::forTenant($tenant->id)->findOrFail($id);
        abort_unless($plan->membership_id === $actor->id || $actor->hasRole('owner'), 403);
        abort_unless(in_array($plan->status, ['draft', 'returned'], true), 409, 'Tour plan cannot be submitted in current state.');

        DB::transaction(function () use ($plan, $tenant, $actor) {
            $plan->update(['status' => 'submitted', 'submitted_at' => now(), 'return_reason' => null]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'tour_plan',
                'subject_id' => $plan->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'submitted',
                'created_at' => now(),
            ]);
        });

        return back()->with('success', 'Tour plan submitted for approval.');
    }

    public function approve(string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $plan = TourPlan::forTenant($tenant->id)->findOrFail($id);
        abort_unless($plan->status === 'submitted', 409, 'Only submitted tour plans can be approved.');

        DB::transaction(function () use ($plan, $tenant, $actor) {
            $plan->update([
                'status' => 'approved',
                'approved_at' => now(),
                'approved_by_membership_id' => $actor->id,
            ]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'tour_plan',
                'subject_id' => $plan->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'approved',
                'created_at' => now(),
            ]);
            AuditLogger::log('tour_plan.approved', $actor->user_id, $tenant->id, 'tour_plan', $plan->id);
        });

        return back()->with('success', 'Tour plan approved.');
    }

    public function returnPlan(Request $request, string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate(['reason' => ['required', 'string', 'min:3', 'max:500']]);
        $plan = TourPlan::forTenant($tenant->id)->findOrFail($id);
        abort_unless($plan->status === 'submitted', 409);

        DB::transaction(function () use ($plan, $tenant, $actor, $data) {
            $plan->update(['status' => 'returned', 'return_reason' => $data['reason']]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'tour_plan',
                'subject_id' => $plan->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'returned',
                'reason' => $data['reason'],
                'created_at' => now(),
            ]);
        });

        return back()->with('success', 'Tour plan returned with reason.');
    }
}

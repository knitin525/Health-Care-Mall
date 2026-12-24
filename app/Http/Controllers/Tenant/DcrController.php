<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\Approval;
use App\Domain\Pharma\Models\CallEntry;
use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Dcr;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DcrController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $membership = $this->tenantContext->membership();

        $query = Dcr::forTenant($tenant->id)->with(['membership.user:id,name', 'callEntries.contact:id,name,city']);
        if ($membership->hasRole('mr')) {
            $query->where('membership_id', $membership->id);
        } elseif ($membership->hasRole('manager')) {
            $teamIds = $membership->directReports()->pluck('id')->push($membership->id);
            $query->whereIn('membership_id', $teamIds);
        }

        return Inertia::render('Tenant/Dcr', [
            'dcrs' => $query->orderByDesc('report_date')->orderByDesc('version')->limit(50)->get(),
            'contacts' => Contact::forTenant($tenant->id)->where('is_active', true)->orderBy('name')->get(['id', 'name', 'city']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();

        $data = $request->validate([
            'report_date' => ['required', 'date'],
            'contact_id' => ['required', 'integer'],
            'visit_purpose' => ['required', 'string', 'max:160'],
            'approved_material_ref' => ['nullable', 'string', 'max:120'],
            'outcome' => ['required', 'string', 'max:200'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        Contact::forTenant($tenant->id)->findOrFail($data['contact_id']);

        DB::transaction(function () use ($tenant, $actor, $data) {
            $dcr = Dcr::forTenant($tenant->id)
                ->where('membership_id', $actor->id)
                ->where('report_date', $data['report_date'])
                ->latest('version')
                ->first();

            if (! $dcr || $dcr->status === 'approved') {
                $nextVer = $dcr ? $dcr->version + 1 : 1;
                $dcr = Dcr::create([
                    'tenant_id' => $tenant->id,
                    'membership_id' => $actor->id,
                    'report_date' => $data['report_date'],
                    'status' => 'draft',
                    'version' => $nextVer,
                ]);
            }

            CallEntry::create([
                'tenant_id' => $tenant->id,
                'dcr_id' => $dcr->id,
                'contact_id' => $data['contact_id'],
                'occurred_at' => now(),
                'visit_purpose' => $data['visit_purpose'],
                'approved_material_ref' => $data['approved_material_ref'] ?? null,
                'outcome' => $data['outcome'],
                'notes' => $data['notes'] ?? null,
            ]);
        });

        return back()->with('success', 'Call entry added to DCR.');
    }

    public function submit(string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        $dcr = Dcr::forTenant($tenant->id)->withCount('callEntries')->findOrFail($id);
        abort_unless($dcr->membership_id === $actor->id || $actor->hasRole('owner'), 403);
        abort_unless(in_array($dcr->status, ['draft', 'returned'], true), 409, 'DCR cannot be submitted in current state.');
        abort_if($dcr->call_entries_count < 1, 422, 'Add at least one call entry before submitting.');

        DB::transaction(function () use ($dcr, $tenant, $actor) {
            $wasReturned = $dcr->status === 'returned';
            $dcr->update([
                'status' => 'submitted',
                'submitted_at' => now(),
                'return_reason' => null,
            ]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'dcr',
                'subject_id' => $dcr->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => $wasReturned ? 'revised' : 'submitted',
                'created_at' => now(),
            ]);
            AuditLogger::log('dcr.submitted', $actor->user_id, $tenant->id, 'dcr', $dcr->id);
        });

        return back()->with('success', 'DCR submitted for approval.');
    }

    public function approve(string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $dcr = Dcr::forTenant($tenant->id)->findOrFail($id);
        abort_unless($dcr->status === 'submitted', 409, 'Only submitted DCRs can be approved.');

        DB::transaction(function () use ($dcr, $tenant, $actor) {
            $dcr->update([
                'status' => 'approved',
                'approved_at' => now(),
                'approved_by_membership_id' => $actor->id,
            ]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'dcr',
                'subject_id' => $dcr->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'approved',
                'created_at' => now(),
            ]);
            AuditLogger::log('dcr.approved', $actor->user_id, $tenant->id, 'dcr', $dcr->id);
        });

        return back()->with('success', 'DCR approved.');
    }

    public function returnDcr(Request $request, string $tenantSlug, int $id): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate(['reason' => ['required', 'string', 'min:3', 'max:500']]);
        $dcr = Dcr::forTenant($tenant->id)->findOrFail($id);
        abort_unless($dcr->status === 'submitted', 409);

        DB::transaction(function () use ($dcr, $tenant, $actor, $data) {
            $dcr->update(['status' => 'returned', 'return_reason' => $data['reason']]);
            Approval::create([
                'tenant_id' => $tenant->id,
                'subject_type' => 'dcr',
                'subject_id' => $dcr->id,
                'step' => 'manager_review',
                'actor_membership_id' => $actor->id,
                'action' => 'returned',
                'reason' => $data['reason'],
                'created_at' => now(),
            ]);
            AuditLogger::log('dcr.returned', $actor->user_id, $tenant->id, 'dcr', $dcr->id, ['reason' => $data['reason']]);
        });

        return back()->with('success', 'DCR returned for correction.');
    }
}

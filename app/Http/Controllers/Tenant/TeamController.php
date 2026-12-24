<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Tenancy\Models\Membership;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $membership = $this->tenantContext->membership();
        abort_unless($membership->hasRole('owner', 'manager', 'analyst'), 403);

        $members = Membership::where('tenant_id', $tenant->id)
            ->with(['user:id,name,email,status', 'manager.user:id,name'])
            ->orderBy('role')
            ->get();

        $subscription = $tenant->activeSubscription()->with('plan')->first();

        return Inertia::render('Tenant/Team', [
            'members' => $members,
            'seatLimit' => $subscription ? $subscription->effectiveSeatLimit() : 5,
            'activeSeats' => $tenant->activeSeatCount(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner'), 403, 'Only workspace owners can invite team members.');

        $subscription = $tenant->activeSubscription()->with('plan')->first();
        $seatLimit = $subscription ? $subscription->effectiveSeatLimit() : 5;
        if ($tenant->activeSeatCount() >= $seatLimit) {
            return back()->with('error', "Seat limit ({$seatLimit}) reached for your current plan. Upgrade to add more members.");
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'role' => ['required', Rule::in(Membership::ROLES)],
            'manager_membership_id' => ['nullable', 'integer'],
        ]);

        if (! empty($data['manager_membership_id'])) {
            $managerExists = Membership::where('tenant_id', $tenant->id)
                ->where('id', $data['manager_membership_id'])
                ->exists();
            abort_unless($managerExists, 422, 'Manager must belong to this workspace.');
        }

        $user = User::firstOrCreate(
            ['email' => $data['email']],
            [
                'name' => $data['name'],
                'password' => Hash::make(Str::random(24)),
                'status' => 'active',
            ]
        );

        $existing = Membership::where('tenant_id', $tenant->id)->where('user_id', $user->id)->first();
        if ($existing) {
            return back()->with('error', 'User is already a member of this workspace.');
        }

        $created = Membership::create([
            'tenant_id' => $tenant->id,
            'user_id' => $user->id,
            'role' => $data['role'],
            'manager_membership_id' => $data['manager_membership_id'] ?? null,
            'status' => 'active',
            'invited_at' => now(),
            'joined_at' => now(),
        ]);

        AuditLogger::log('team.member_added', $actor->user_id, $tenant->id, 'membership', $created->id, ['role' => $data['role']]);

        return back()->with('success', 'Team member added.');
    }

    public function toggleStatus(Request $request, string $tenantSlug, int $membershipId): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner'), 403);

        $target = Membership::where('tenant_id', $tenant->id)->findOrFail($membershipId);
        abort_if($target->id === $actor->id, 422, 'Cannot suspend your own owner membership.');

        $newStatus = $target->status === 'active' ? 'suspended' : 'active';
        $target->update(['status' => $newStatus]);

        AuditLogger::log('team.member_status_changed', $actor->user_id, $tenant->id, 'membership', $target->id, ['status' => $newStatus]);

        return back()->with('success', "Membership updated to {$newStatus}.");
    }
}

<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Dcr;
use App\Domain\Pharma\Models\Expense;
use App\Domain\Pharma\Models\SalesAggregate;
use App\Domain\Pharma\Models\Target;
use App\Domain\Pharma\Models\TourPlan;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $membership = $this->tenantContext->membership();
        $today = now('Asia/Kolkata')->toDateString();
        $periodYm = now('Asia/Kolkata')->format('Y-m');

        $isMr = $membership->hasRole('mr');
        $dcrQuery = Dcr::forTenant($tenant->id);
        $expenseQuery = Expense::forTenant($tenant->id);
        $tourQuery = TourPlan::forTenant($tenant->id);

        if ($isMr) {
            $dcrQuery->where('membership_id', $membership->id);
            $expenseQuery->where('membership_id', $membership->id);
            $tourQuery->where('membership_id', $membership->id);
        } elseif ($membership->hasRole('manager')) {
            $teamIds = $membership->directReports()->pluck('id')->push($membership->id);
            $dcrQuery->whereIn('membership_id', $teamIds);
            $expenseQuery->whereIn('membership_id', $teamIds);
            $tourQuery->whereIn('membership_id', $teamIds);
        }

        $targetTotal = (int) Target::forTenant($tenant->id)->where('period_ym', $periodYm)->sum('target_value');
        $actualTotal = (int) SalesAggregate::forTenant($tenant->id)->where('period_ym', $periodYm)->sum('actual_value');
        $attainmentPct = $targetTotal > 0 ? round(($actualTotal / $targetTotal) * 100, 1) : null;

        $subscription = $tenant->activeSubscription()->with('plan')->first();

        return Inertia::render('Tenant/Dashboard', [
            'stats' => [
                'active_staff' => $tenant->memberships()->where('status', 'active')->count(),
                'seat_limit' => $subscription ? $subscription->effectiveSeatLimit() : 5,
                'contacts_count' => Contact::forTenant($tenant->id)->where('is_active', true)->count(),
                'today_dcrs_submitted' => (clone $dcrQuery)->where('report_date', $today)->whereIn('status', ['submitted', 'approved'])->count(),
                'pending_dcr_approvals' => (clone $dcrQuery)->where('status', 'submitted')->count(),
                'returned_dcrs' => (clone $dcrQuery)->where('status', 'returned')->count(),
                'pending_tour_approvals' => (clone $tourQuery)->where('status', 'submitted')->count(),
                'pending_expense_approvals' => (clone $expenseQuery)->where('status', 'submitted')->count(),
                'approved_expenses_for_settlement' => Expense::forTenant($tenant->id)->where('status', 'approved')->count(),
                'target_total' => $targetTotal,
                'actual_total' => $actualTotal,
                'attainment_pct' => $attainmentPct,
            ],
            'recentDcrs' => (clone $dcrQuery)
                ->with(['membership.user:id,name'])
                ->orderByDesc('report_date')
                ->limit(5)
                ->get(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Pharma\Models\Dcr;
use App\Domain\Pharma\Models\SalesAggregate;
use App\Domain\Pharma\Models\Target;
use App\Domain\Pharma\Models\Territory;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use App\Support\CsvSanitizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TargetReportController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function targets(Request $request): Response
    {
        $tenant = $this->tenantContext->tenant();
        $period = (string) $request->query('period', now('Asia/Kolkata')->format('Y-m'));

        $targets = Target::forTenant($tenant->id)->where('period_ym', $period)->get();
        $actuals = SalesAggregate::forTenant($tenant->id)->where('period_ym', $period)->get();
        $territories = Territory::forTenant($tenant->id)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('Tenant/Targets', [
            'period' => $period,
            'targets' => $targets,
            'actuals' => $actuals,
            'territories' => $territories,
        ]);
    }

    public function storeTarget(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate([
            'period_ym' => ['required', 'regex:/^\d{4}-\d{2}$/'],
            'territory_id' => ['nullable', 'integer'],
            'target_inr' => ['required', 'numeric', 'min:0'],
            'actual_inr' => ['nullable', 'numeric', 'min:0'],
        ]);

        if (! empty($data['territory_id'])) {
            Territory::forTenant($tenant->id)->findOrFail($data['territory_id']);
        }

        Target::updateOrCreate(
            [
                'tenant_id' => $tenant->id,
                'period_ym' => $data['period_ym'],
                'territory_id' => $data['territory_id'] ?? null,
                'membership_id' => null,
                'metric' => 'revenue_paise',
            ],
            ['target_value' => (int) round(((float) $data['target_inr']) * 100)]
        );

        if (isset($data['actual_inr'])) {
            SalesAggregate::updateOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'period_ym' => $data['period_ym'],
                    'territory_id' => $data['territory_id'] ?? null,
                    'membership_id' => null,
                ],
                ['actual_value' => (int) round(((float) $data['actual_inr']) * 100)]
            );
        }

        return back()->with('success', 'Target and sales aggregate saved.');
    }

    public function exportDcrsCsv(): StreamedResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager', 'finance', 'analyst'), 403);

        $dcrs = Dcr::forTenant($tenant->id)
            ->with(['membership.user:id,name,email'])
            ->withCount('callEntries')
            ->orderByDesc('report_date')
            ->get();

        $filename = $tenant->slug.'-dcrs-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($dcrs) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['DCR ID', 'Date', 'Member', 'Email', 'Status', 'Version', 'Call Entries']);
            foreach ($dcrs as $dcr) {
                fputcsv($out, [
                    CsvSanitizer::cell($dcr->id),
                    CsvSanitizer::cell($dcr->report_date?->format('Y-m-d')),
                    CsvSanitizer::cell($dcr->membership?->user?->name),
                    CsvSanitizer::cell($dcr->membership?->user?->email),
                    CsvSanitizer::cell($dcr->status),
                    CsvSanitizer::cell($dcr->version),
                    CsvSanitizer::cell($dcr->call_entries_count),
                ]);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}

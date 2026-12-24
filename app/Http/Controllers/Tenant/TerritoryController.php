<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\Territory;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TerritoryController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $territories = Territory::forTenant($tenant->id)
            ->with('parent:id,name,code')
            ->orderBy('name')
            ->get();

        return Inertia::render('Tenant/Territories', [
            'territories' => $territories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40'],
            'parent_id' => ['nullable', 'integer'],
        ]);

        if (! empty($data['parent_id'])) {
            Territory::forTenant($tenant->id)->findOrFail($data['parent_id']);
        }

        $territory = Territory::create([
            'tenant_id' => $tenant->id,
            'name' => $data['name'],
            'code' => strtoupper($data['code']),
            'parent_id' => $data['parent_id'] ?? null,
        ]);

        AuditLogger::log('territory.created', $actor->user_id, $tenant->id, 'territory', $territory->id);

        return back()->with('success', 'Territory created.');
    }
}

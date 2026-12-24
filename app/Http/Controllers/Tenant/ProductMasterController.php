<?php

namespace App\Http\Controllers\Tenant;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Pharma\Models\ProductMaster;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductMasterController extends Controller
{
    public function __construct(private TenantContext $tenantContext) {}

    public function index(): Response
    {
        $tenant = $this->tenantContext->tenant();
        $products = ProductMaster::forTenant($tenant->id)->orderBy('name')->get();

        return Inertia::render('Tenant/ProductMasters', [
            'products' => $products,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenantContext->tenant();
        $actor = $this->tenantContext->membership();
        abort_unless($actor->hasRole('owner', 'manager'), 403);

        $data = $request->validate([
            'sku' => ['required', 'string', 'max:60'],
            'name' => ['required', 'string', 'max:160'],
            'category' => ['nullable', 'string', 'max:80'],
            'approved_material_ref' => ['nullable', 'string', 'max:120'],
            'approved_material_version' => ['nullable', 'string', 'max:40'],
        ]);

        $product = ProductMaster::updateOrCreate(
            ['tenant_id' => $tenant->id, 'sku' => strtoupper($data['sku'])],
            [
                'name' => $data['name'],
                'category' => $data['category'] ?? null,
                'approved_material_ref' => $data['approved_material_ref'] ?? null,
                'approved_material_version' => $data['approved_material_version'] ?? null,
                'is_active' => true,
            ]
        );

        AuditLogger::log('product_master.saved', $actor->user_id, $tenant->id, 'product_master', $product->id);

        return back()->with('success', 'Product master saved.');
    }
}

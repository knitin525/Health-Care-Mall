<?php

namespace App\Http\Middleware;

use App\Domain\Tenancy\Models\Membership;
use App\Domain\Tenancy\Models\Tenant;
use App\Domain\Tenancy\Services\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenantContext
{
    public function __construct(private TenantContext $tenantContext) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user || $user->status !== 'active') {
            abort(403, 'Account is not active.');
        }

        $tenantParam = $request->route('tenant');
        $tenant = $tenantParam instanceof Tenant
            ? $tenantParam
            : Tenant::where('slug', (string) $tenantParam)->first();

        if (! $tenant || $tenant->status === 'suspended') {
            abort(404, 'Workspace not found or suspended.');
        }

        $membership = Membership::where('tenant_id', $tenant->id)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->first();

        if (! $membership) {
            abort(403, 'You do not have active access to this workspace.');
        }

        $this->tenantContext->set($tenant, $membership);
        $request->attributes->set('tenant', $tenant);
        $request->attributes->set('membership', $membership);

        return $next($request);
    }
}

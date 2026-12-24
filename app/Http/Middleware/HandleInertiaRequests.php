<?php

namespace App\Http\Middleware;

use App\Domain\Tenancy\Services\TenantContext;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $tenantContext = app(TenantContext::class);

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'public_id' => $user->public_id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_platform_admin' => $user->is_platform_admin,
                    'platform_role' => $user->platform_role,
                    'mfa_enabled' => $user->mfa_enabled,
                ] : null,
                'memberships' => $user
                    ? $user->activeMemberships()->with('tenant:id,slug,legal_name,status')->get()->map(fn ($m) => [
                        'id' => $m->id,
                        'role' => $m->role,
                        'tenant' => [
                            'id' => $m->tenant->id,
                            'slug' => $m->tenant->slug,
                            'legal_name' => $m->tenant->legal_name,
                            'status' => $m->tenant->status,
                        ],
                    ])
                    : [],
            ],
            'currentTenant' => $tenantContext->tenant() ? [
                'id' => $tenantContext->tenant()->id,
                'slug' => $tenantContext->tenant()->slug,
                'legal_name' => $tenantContext->tenant()->legal_name,
                'status' => $tenantContext->tenant()->status,
            ] : null,
            'currentMembership' => $tenantContext->membership() ? [
                'id' => $tenantContext->membership()->id,
                'role' => $tenantContext->membership()->role,
                'status' => $tenantContext->membership()->status,
            ] : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}

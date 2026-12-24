<?php

namespace App\Http\Controllers\Api\V1;

use App\Domain\Billing\Models\Plan;
use App\Domain\Commerce\Models\Product;
use App\Domain\Directory\Models\Listing;
use App\Domain\Pharma\Models\Contact;
use App\Domain\Pharma\Models\Dcr;
use App\Domain\Tenancy\Services\TenantContext;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApiController extends Controller
{
    public function plans(): JsonResponse
    {
        return response()->json([
            'data' => Plan::where('is_active', true)->orderBy('price_paise')->get(),
        ]);
    }

    public function products(): JsonResponse
    {
        return response()->json([
            'data' => Product::where('status', 'published')->orderBy('title')->get([
                'public_id', 'slug', 'category', 'title', 'summary', 'price_paise', 'currency', 'license_name', 'version_label',
            ]),
        ]);
    }

    public function listings(): JsonResponse
    {
        $listings = Listing::where('status', 'approved')->orderByDesc('is_sponsored')->get()->map(fn (Listing $l) => [
            'slug' => $l->slug,
            'company_name' => $l->company_name,
            'category' => $l->category,
            'city' => $l->city,
            'state' => $l->state,
            'tier' => $l->tier,
            'is_sponsored' => $l->is_sponsored,
            'is_verified_active' => $l->hasActiveVerification(),
        ]);

        return response()->json(['data' => $listings]);
    }

    public function tenantContacts(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $tenant = $tenantContext->tenant();
        $contacts = Contact::forTenant($tenant->id)
            ->orderBy('name')
            ->paginate(min(100, max(1, (int) $request->query('per_page', 25))));

        return response()->json($contacts);
    }

    public function tenantDcrs(Request $request, TenantContext $tenantContext): JsonResponse
    {
        $tenant = $tenantContext->tenant();
        $membership = $tenantContext->membership();

        $query = Dcr::forTenant($tenant->id)->withCount('callEntries');
        if ($membership->hasRole('mr')) {
            $query->where('membership_id', $membership->id);
        }

        return response()->json(
            $query->orderByDesc('report_date')->paginate(min(100, max(1, (int) $request->query('per_page', 25))))
        );
    }
}

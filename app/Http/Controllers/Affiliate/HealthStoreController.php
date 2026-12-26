<?php

namespace App\Http\Controllers\Affiliate;

use App\Domain\Affiliate\Models\AffiliateOffer;
use App\Domain\Support\FeatureFlag;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class HealthStoreController extends Controller
{
    public function index(Request $request): Response
    {
        $enabled = FeatureFlag::enabled('affiliate_channel');
        $category = trim((string) $request->query('category', ''));
        $q = trim((string) $request->query('q', ''));

        $offers = $enabled
            ? AffiliateOffer::with('provider:id,name,allowed_domain,disclosure_text,is_enabled')
                ->where('status', 'approved')
                ->whereHas('provider', fn ($query) => $query->where('is_enabled', true))
                ->when($category !== '', fn ($query) => $query->where('category', $category))
                ->when($q !== '', fn ($query) => $query->where('title', 'like', "%{$q}%"))
                ->orderByRaw('image_url IS NULL ASC')
                ->orderBy('id')
                ->get()
            : collect();

        $allCategories = $enabled
            ? AffiliateOffer::where('status', 'approved')->distinct()->pluck('category')
            : collect();

        return Inertia::render('Public/HealthStore', [
            'channelEnabled' => $enabled,
            'offers' => $offers,
            'categories' => $allCategories,
            'filters' => ['category' => $category, 'q' => $q],
        ]);
    }

    public function show(string $slug): Response
    {
        abort_unless(FeatureFlag::enabled('affiliate_channel'), 404);
        $offer = AffiliateOffer::with('provider')->where('slug', $slug)->firstOrFail();
        abort_unless($offer->isLiveEligible(), 404);

        return Inertia::render('Public/AffiliateOfferDetail', [
            'offer' => $offer,
        ]);
    }

    public function outboundRedirect(Request $request, string $slug): RedirectResponse
    {
        abort_unless(FeatureFlag::enabled('affiliate_channel'), 403, 'Affiliate channel is currently disabled.');
        $offer = AffiliateOffer::with('provider')->where('slug', $slug)->firstOrFail();
        abort_unless($offer->isLiveEligible(), 403, 'Offer or provider is not approved.');

        DB::table('affiliate_clicks')->insert([
            'offer_id' => $offer->id,
            'placement' => (string) $request->query('placement', 'health_store'),
            'ip_hash' => hash('sha256', (string) $request->ip()),
            'clicked_at' => now(),
        ]);

        return redirect()->away($offer->special_url);
    }
}

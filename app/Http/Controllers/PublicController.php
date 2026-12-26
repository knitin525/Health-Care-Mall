<?php

namespace App\Http\Controllers;

use App\Domain\Billing\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(): Response
    {
        $featuredPosts = DB::table('posts')
            ->leftJoin('categories', 'posts.category_id', '=', 'categories.id')
            ->where('posts.status', 'published')
            ->orderByDesc('posts.published_at')
            ->limit(3)
            ->get(['posts.id', 'posts.slug', 'posts.title', 'posts.excerpt', 'posts.read_minutes', 'posts.published_at', 'categories.name as category_name']);

        $featuredProducts = DB::table('products')
            ->where('status', 'published')
            ->orderBy('title')
            ->limit(4)
            ->get(['id', 'slug', 'category', 'title', 'summary', 'price_paise', 'license_name', 'version_label']);

        $featuredOffers = \App\Domain\Support\FeatureFlag::enabled('affiliate_channel')
            ? \App\Domain\Affiliate\Models\AffiliateOffer::with('provider:id,name,disclosure_text,is_enabled')
                ->where('status', 'approved')
                ->whereHas('provider', fn ($q) => $q->where('is_enabled', true))
                ->orderByRaw('image_url IS NULL ASC')
                ->orderBy('id')
                ->limit(12)
                ->get()
            : collect();

        return Inertia::render('Public/Home', [
            'featuredPosts' => $featuredPosts,
            'featuredProducts' => $featuredProducts,
            'featuredOffers' => $featuredOffers,
        ]);
    }

    public function solutionsPharma(): Response
    {
        $plans = Plan::where('is_active', true)->orderBy('price_paise')->get();

        return Inertia::render('Public/SolutionsPharma', [
            'plans' => $plans,
        ]);
    }

    public function pricing(): Response
    {
        $plans = Plan::where('is_active', true)->orderBy('price_paise')->get();

        return Inertia::render('Public/Pricing', [
            'plans' => $plans,
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('Public/About');
    }

    public function contact(): Response
    {
        return Inertia::render('Public/Contact');
    }

    public function submitLead(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:demo,contact,newsletter'],
            'name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'company' => ['nullable', 'string', 'max:160'],
            'subject' => ['nullable', 'string', 'max:160'],
            'message' => ['nullable', 'string', 'max:2000'],
            'consent_given' => ['accepted'],
        ]);

        DB::table('demo_leads')->insert([
            'type' => $data['type'],
            'name' => $data['name'] ?? null,
            'email' => $data['email'],
            'company' => $data['company'] ?? null,
            'subject' => $data['subject'] ?? null,
            'message' => $data['message'] ?? null,
            'consent_given' => true,
            'consent_at' => now(),
            'status' => 'new',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Thank you! Your request has been recorded.');
    }
}

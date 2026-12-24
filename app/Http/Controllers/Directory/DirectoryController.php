<?php

namespace App\Http\Controllers\Directory;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Directory\Models\Enquiry;
use App\Domain\Directory\Models\Listing;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        $category = trim((string) $request->query('category', ''));
        $q = trim((string) $request->query('q', ''));

        $listings = Listing::where('status', 'approved')
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('company_name', 'like', "%{$q}%")
                        ->orWhere('city', 'like', "%{$q}%")
                        ->orWhere('state', 'like', "%{$q}%");
                });
            })
            ->orderByDesc('is_sponsored')
            ->orderBy('company_name')
            ->get()
            ->map(fn (Listing $l) => [
                'id' => $l->id,
                'slug' => $l->slug,
                'company_name' => $l->company_name,
                'category' => $l->category,
                'city' => $l->city,
                'state' => $l->state,
                'description' => $l->description,
                'tier' => $l->tier,
                'is_sponsored' => $l->is_sponsored,
                'is_verified_active' => $l->hasActiveVerification(),
                'verified_scope' => $l->hasActiveVerification() ? $l->verified_scope : null,
            ]);

        return Inertia::render('Public/Directory', [
            'listings' => $listings,
            'filters' => ['category' => $category, 'q' => $q],
        ]);
    }

    public function show(string $slug): Response
    {
        $listing = Listing::where('slug', $slug)->where('status', 'approved')->firstOrFail();

        return Inertia::render('Public/CompanyProfile', [
            'listing' => [
                'id' => $listing->id,
                'slug' => $listing->slug,
                'company_name' => $listing->company_name,
                'category' => $listing->category,
                'city' => $listing->city,
                'state' => $listing->state,
                'website' => $listing->website,
                'description' => $listing->description,
                'tier' => $listing->tier,
                'is_sponsored' => $listing->is_sponsored,
                'is_verified_active' => $listing->hasActiveVerification(),
                'verified_scope' => $listing->hasActiveVerification() ? $listing->verified_scope : null,
                'verified_expires_at' => $listing->hasActiveVerification() ? $listing->verified_expires_at?->toDateString() : null,
            ],
        ]);
    }

    public function sendEnquiry(Request $request, string $slug): RedirectResponse
    {
        $listing = Listing::where('slug', $slug)->where('status', 'approved')->firstOrFail();

        $data = $request->validate([
            'sender_name' => ['required', 'string', 'max:120'],
            'sender_email' => ['required', 'email', 'max:160'],
            'sender_company' => ['nullable', 'string', 'max:160'],
            'business_purpose' => ['required', 'string', 'min:10', 'max:2000'],
            'consent_given' => ['accepted'],
        ]);

        $enquiry = Enquiry::create([
            'listing_id' => $listing->id,
            'sender_user_id' => $request->user()?->id,
            'sender_name' => $data['sender_name'],
            'sender_email' => $data['sender_email'],
            'sender_company' => $data['sender_company'] ?? null,
            'business_purpose' => $data['business_purpose'],
            'consent_given' => true,
            'status' => 'new',
            'ip_hash' => hash('sha256', (string) $request->ip()),
        ]);

        AuditLogger::log('directory.enquiry_sent', $request->user()?->id, null, 'enquiry', $enquiry->id, [
            'listing_id' => $listing->id,
        ]);

        return back()->with('success', 'Your business enquiry has been routed to '.$listing->company_name.'.');
    }

    public function apply(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:180'],
            'category' => ['required', 'in:pcd_franchise,third_party_mfg,distributor,service_supplier'],
            'city' => ['required', 'string', 'max:80'],
            'state' => ['required', 'string', 'max:80'],
            'website' => ['nullable', 'url', 'max:255'],
            'business_email' => ['required', 'email', 'max:160'],
            'description' => ['required', 'string', 'min:20', 'max:2000'],
        ]);

        $slug = Str::slug($data['company_name']).'-'.Str::lower(Str::random(5));

        $listing = Listing::create([
            ...$data,
            'owner_user_id' => $user->id,
            'slug' => $slug,
            'tier' => 'basic',
            'status' => 'pending_review',
        ]);

        AuditLogger::log('directory.listing_applied', $user->id, null, 'listing', $listing->id);

        return back()->with('success', 'Listing application submitted for moderation review.');
    }
}

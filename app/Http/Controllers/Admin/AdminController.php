<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Audit\Models\AuditEvent;
use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Commerce\Models\Order;
use App\Domain\Directory\Models\Listing;
use App\Domain\Tenancy\Models\Tenant;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'metrics' => [
                'tenants_count' => Tenant::count(),
                'paid_orders_count' => Order::where('status', 'paid')->count(),
                'paid_revenue_paise' => (int) Order::where('status', 'paid')->sum('total_paise'),
                'pending_listings_count' => Listing::where('status', 'pending_review')->count(),
                'draft_posts_count' => DB::table('posts')->where('status', 'draft')->count(),
                'new_leads_count' => DB::table('demo_leads')->where('status', 'new')->count(),
            ],
            'listings' => Listing::orderByDesc('created_at')->limit(20)->get(),
            'posts' => DB::table('posts')->orderByDesc('updated_at')->limit(20)->get(),
            'leads' => DB::table('demo_leads')->orderByDesc('created_at')->limit(20)->get(),
            'auditEvents' => AuditEvent::orderByDesc('created_at')->limit(20)->get(),
        ]);
    }

    public function reviewListing(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:approved,rejected,suspended'],
            'tier' => ['required', 'in:basic,verified,featured'],
            'verified_scope' => ['nullable', 'string', 'max:255'],
        ]);

        $listing = Listing::findOrFail($id);
        $listing->update([
            'status' => $data['status'],
            'tier' => $data['tier'],
            'is_sponsored' => $data['tier'] === 'featured',
            'verified_scope' => $data['verified_scope'] ?? $listing->verified_scope,
            'verified_expires_at' => in_array($data['tier'], ['verified', 'featured'], true) ? now()->addYear() : null,
            'verified_by_user_id' => $request->user()->id,
        ]);

        AuditLogger::log('admin.listing_reviewed', $request->user()->id, null, 'listing', $listing->id, ['status' => $data['status']]);

        return back()->with('success', 'Listing moderation updated.');
    }

    public function publishPost(Request $request, int $id): RedirectResponse
    {
        $post = DB::table('posts')->where('id', $id)->first();
        abort_unless($post !== null, 404);
        abort_if(empty($post->body), 422, 'Cannot publish a draft post with an empty body.');

        DB::table('posts')->where('id', $id)->update([
            'status' => 'published',
            'reviewer_name' => $request->user()->name,
            'published_at' => now(),
            'last_reviewed_at' => now(),
            'updated_at' => now(),
        ]);

        AuditLogger::log('admin.post_published', $request->user()->id, null, 'post', $id);

        return back()->with('success', 'Article published.');
    }
}

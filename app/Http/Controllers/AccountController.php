<?php

namespace App\Http\Controllers;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Commerce\Models\DownloadEntitlement;
use App\Domain\Commerce\Models\Order;
use App\Domain\Directory\Models\Listing;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $orders = Order::where('user_id', $user->id)
            ->with('lines')
            ->orderByDesc('created_at')
            ->get();

        $entitlements = DownloadEntitlement::where('user_id', $user->id)
            ->with(['product:id,title,slug,version_label,license_name', 'orderLine.order:id,status,invoice_number'])
            ->orderByDesc('created_at')
            ->get();

        $listings = Listing::where('owner_user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        $privacyRequests = DB::table('privacy_requests')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Account/Index', [
            'orders' => $orders,
            'entitlements' => $entitlements,
            'listings' => $listings,
            'privacyRequests' => $privacyRequests,
        ]);
    }

    public function storePrivacyRequest(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'request_type' => ['required', 'in:access,correction,deletion'],
            'details' => ['nullable', 'string', 'max:2000'],
        ]);

        DB::table('privacy_requests')->insert([
            'user_id' => $user->id,
            'email' => $user->email,
            'request_type' => $data['request_type'],
            'details' => $data['details'] ?? null,
            'status' => 'open',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        AuditLogger::log('privacy.request_created', $user->id, null, 'privacy_request', null, ['type' => $data['request_type']]);

        return back()->with('success', 'Your DPDP privacy request has been logged.');
    }
}

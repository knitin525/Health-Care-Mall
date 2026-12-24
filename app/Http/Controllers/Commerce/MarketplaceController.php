<?php

namespace App\Http\Controllers\Commerce;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Commerce\Models\DownloadEntitlement;
use App\Domain\Commerce\Models\Order;
use App\Domain\Commerce\Models\OrderLine;
use App\Domain\Commerce\Models\Product;
use App\Domain\Commerce\Services\RazorpayWebhookService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MarketplaceController extends Controller
{
    public function index(Request $request): Response
    {
        $category = trim((string) $request->query('category', ''));
        $q = trim((string) $request->query('q', ''));

        $products = Product::where('status', 'published')
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->when($q !== '', fn ($query) => $query->where('title', 'like', "%{$q}%"))
            ->orderBy('title')
            ->get();

        $categories = Product::where('status', 'published')->distinct()->pluck('category');

        return Inertia::render('Public/Marketplace', [
            'products' => $products,
            'categories' => $categories,
            'filters' => ['category' => $category, 'q' => $q],
        ]);
    }

    public function show(string $slug): Response
    {
        $product = Product::where('slug', $slug)->where('status', 'published')->firstOrFail();

        return Inertia::render('Public/ProductDetail', [
            'product' => $product,
        ]);
    }

    public function createOrder(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'product_id' => ['required', 'integer'],
        ]);

        $product = Product::where('status', 'published')->findOrFail($data['product_id']);

        $order = DB::transaction(function () use ($user, $product) {
            $order = Order::create([
                'user_id' => $user->id,
                'status' => 'pending',
                'subtotal_paise' => $product->price_paise,
                'tax_paise' => 0,
                'total_paise' => $product->price_paise,
                'currency' => $product->currency,
                'razorpay_order_id' => 'order_test_'.Str::random(14),
            ]);

            OrderLine::create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'title_snapshot' => $product->title,
                'license_snapshot' => $product->license_name,
                'version_snapshot' => $product->version_label,
                'unit_price_paise' => $product->price_paise,
                'quantity' => 1,
            ]);

            AuditLogger::log('order.created', $user->id, null, 'order', $order->id);

            return $order;
        });

        return redirect('/account')->with('success', "Order {$order->public_id} created (Razorpay order {$order->razorpay_order_id}). Awaiting payment confirmation.");
    }

    public function webhook(Request $request, RazorpayWebhookService $webhookService): JsonResponse
    {
        $rawBody = $request->getContent();
        $signature = $request->header('X-Razorpay-Signature');

        if (! $webhookService->verifySignature($rawBody, $signature)) {
            return response()->json(['error' => 'Invalid webhook signature'], 401);
        }

        $payload = json_decode($rawBody, true);
        if (! is_array($payload) || empty($payload['event'])) {
            return response()->json(['error' => 'Invalid payload'], 422);
        }

        $eventId = $request->header('X-Razorpay-Event-Id') ?: hash('sha256', $rawBody);
        $result = $webhookService->handleEvent($eventId, (string) $payload['event'], $payload);

        $code = $result['status'] === 'failed' ? 422 : 200;
        return response()->json($result, $code);
    }

    public function generateSignedDownload(Request $request, int $entitlementId): RedirectResponse|JsonResponse
    {
        $user = $request->user();
        $entitlement = DownloadEntitlement::with(['orderLine.order', 'product'])
            ->where('user_id', $user->id)
            ->findOrFail($entitlementId);

        abort_unless($entitlement->isDownloadable(), 403, 'Download entitlement is inactive, refunded, or limit reached.');

        $signedUrl = URL::temporarySignedRoute(
            'marketplace.download.serve',
            now()->addMinutes(10),
            ['entitlement' => $entitlement->id]
        );

        if ($request->wantsJson()) {
            return response()->json(['url' => $signedUrl]);
        }

        return redirect($signedUrl);
    }

    public function serveSignedFile(Request $request, int $entitlement): StreamedResponse
    {
        abort_unless($request->hasValidSignature(), 403, 'Download link expired or invalid.');

        $record = DownloadEntitlement::with(['orderLine.order', 'product'])->findOrFail($entitlement);
        abort_unless($record->user_id === $request->user()?->id, 403);
        abort_unless($record->isDownloadable(), 403, 'Entitlement revoked or exhausted.');

        $record->increment('download_count');
        $record->update(['last_downloaded_at' => now()]);

        AuditLogger::log('marketplace.download', $record->user_id, null, 'product', $record->product_id, [
            'entitlement_id' => $record->id,
        ]);

        $disk = Storage::disk(config('filesystems.default', 'local'));
        $fileKey = $record->product->file_key ?? ('products/'.$record->product->slug.'.txt');

        if (! $disk->exists($fileKey)) {
            $disk->put($fileKey, "HealthcareMall Digital Asset: {$record->product->title}\nLicense: {$record->product->license_name}\nVersion: {$record->product->version_label}\n");
        }

        return $disk->download($fileKey, $record->product->slug.'-v'.$record->product->version_label.'.txt');
    }
}

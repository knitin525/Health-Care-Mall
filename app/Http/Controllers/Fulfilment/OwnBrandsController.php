<?php

namespace App\Http\Controllers\Fulfilment;

use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Fulfilment\Models\PhysicalOrder;
use App\Domain\Fulfilment\Services\InventoryFulfilmentService;
use App\Domain\Support\FeatureFlag;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class OwnBrandsController extends Controller
{
    public function index(Request $request): Response
    {
        $checkoutEnabled = FeatureFlag::enabled('own_brands_checkout');
        $category = trim((string) $request->query('category', ''));

        $skus = PhysicalSku::with(['brand:id,name,slug'])
            ->where('compliance_status', 'approved')
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->orderBy('title')
            ->get()
            ->filter(fn (PhysicalSku $s) => $s->isSellable())
            ->values();

        return Inertia::render('Public/OurBrands', [
            'checkoutEnabled' => $checkoutEnabled,
            'skus' => $skus,
            'categories' => $skus->pluck('category')->unique()->values(),
            'filters' => ['category' => $category],
        ]);
    }

    public function show(string $slug): Response
    {
        $sku = PhysicalSku::with('brand')->where('slug', $slug)->firstOrFail();
        abort_unless($sku->isSellable(), 404);

        $availableStock = (int) $sku->lots()
            ->where('qa_status', 'released')
            ->where('expires_on', '>', now()->addDays(30)->toDateString())
            ->sum('qty_available');

        return Inertia::render('Public/ShopProduct', [
            'checkoutEnabled' => FeatureFlag::enabled('own_brands_checkout'),
            'sku' => $sku,
            'availableStock' => $availableStock,
        ]);
    }

    public function placeOrder(Request $request, string $slug, InventoryFulfilmentService $service): RedirectResponse
    {
        abort_unless(FeatureFlag::enabled('own_brands_checkout'), 403, 'Own-brand checkout is disabled until clearance.');

        $sku = PhysicalSku::where('slug', $slug)->firstOrFail();
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:10'],
            'shipping_city' => ['required', 'string', 'max:80'],
            'shipping_pincode' => ['required', 'string', 'regex:/^\d{6}$/'],
        ]);

        try {
            $order = $service->reserveFefo(
                $request->user(),
                $sku,
                (int) $data['quantity'],
                $data['shipping_city'],
                $data['shipping_pincode']
            );
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect('/account')->with('success', "Sandbox physical order {$order->public_id} allocated.");
    }

    public function dispatchOrder(Request $request, int $orderId): RedirectResponse
    {
        $order = PhysicalOrder::with(['sku', 'lot'])->findOrFail($orderId);
        abort_if($order->status === 'recall_frozen', 409, 'Dispatch blocked: order is frozen by an active recall.');
        abort_if($order->lot?->qa_status === 'recalled', 409, 'Dispatch blocked: allocated lot is recalled.');
        abort_unless($order->sku->isSellable(), 409, 'Dispatch blocked: SKU compliance is not active.');
        abort_unless($order->status === 'allocated', 409);

        $order->update(['status' => 'dispatched']);

        return back()->with('success', "Order {$order->public_id} dispatched.");
    }
}

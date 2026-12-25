<?php

namespace App\Domain\Fulfilment\Services;

use App\Domain\Audit\Services\AuditLogger;
use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Fulfilment\Models\PhysicalOrder;
use App\Domain\Fulfilment\Models\RecallCase;
use App\Domain\Inventory\Models\InventoryLot;
use App\Domain\Inventory\Models\InventoryMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class InventoryFulfilmentService
{
    public function reserveFefo(User $user, PhysicalSku $sku, int $quantity, string $city, string $pincode): PhysicalOrder
    {
        if (! $sku->isSellable()) {
            throw new RuntimeException('SKU is not compliance-approved or its licence has expired.');
        }

        return DB::transaction(function () use ($user, $sku, $quantity, $city, $pincode) {
            $minExpiry = now()->addDays(30)->toDateString();

            // FEFO: earliest expiry released lot with sufficient available stock
            $lot = InventoryLot::where('physical_sku_id', $sku->id)
                ->where('qa_status', 'released')
                ->where('expires_on', '>', $minExpiry)
                ->where('qty_available', '>=', $quantity)
                ->orderBy('expires_on', 'asc')
                ->lockForUpdate()
                ->first();

            if (! $lot) {
                throw new RuntimeException('Insufficient released non-expired stock for this SKU.');
            }

            $lot->decrement('qty_available', $quantity);
            $lot->increment('qty_reserved', $quantity);

            $order = PhysicalOrder::create([
                'user_id' => $user->id,
                'physical_sku_id' => $sku->id,
                'inventory_lot_id' => $lot->id,
                'quantity' => $quantity,
                'total_paise' => $sku->sale_price_paise * $quantity,
                'currency' => $sku->currency,
                'shipping_city' => $city,
                'shipping_pincode' => $pincode,
                'status' => 'allocated',
                'reserved_until' => now()->addMinutes(30),
            ]);

            InventoryMovement::create([
                'inventory_lot_id' => $lot->id,
                'movement_type' => 'allocated',
                'quantity_delta' => -$quantity,
                'reference_type' => 'physical_order',
                'reference_id' => $order->id,
                'actor_user_id' => $user->id,
                'created_at' => now(),
            ]);

            AuditLogger::log('physical_order.allocated', $user->id, null, 'physical_order', $order->id, [
                'lot_id' => $lot->id,
                'batch' => $lot->batch_number,
            ]);

            return $order;
        });
    }

    public function initiateRecall(PhysicalSku $sku, ?InventoryLot $lot, string $reason, User $actor): RecallCase
    {
        return DB::transaction(function () use ($sku, $lot, $reason, $actor) {
            if ($lot) {
                $lot->update(['qa_status' => 'recalled']);
                PhysicalOrder::where('inventory_lot_id', $lot->id)
                    ->whereIn('status', ['reserved', 'allocated'])
                    ->update(['status' => 'recall_frozen']);
            } else {
                $sku->update(['compliance_status' => 'blocked']);
                InventoryLot::where('physical_sku_id', $sku->id)->update(['qa_status' => 'recalled']);
                PhysicalOrder::where('physical_sku_id', $sku->id)
                    ->whereIn('status', ['reserved', 'allocated'])
                    ->update(['status' => 'recall_frozen']);
            }

            $recall = RecallCase::create([
                'physical_sku_id' => $sku->id,
                'inventory_lot_id' => $lot?->id,
                'reason' => $reason,
                'status' => 'active',
                'initiated_by_user_id' => $actor->id,
            ]);

            AuditLogger::log('recall.initiated', $actor->id, null, 'recall_case', $recall->id, [
                'sku_id' => $sku->id,
                'lot_id' => $lot?->id,
            ]);

            return $recall;
        });
    }
}

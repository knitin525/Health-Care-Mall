<?php

namespace App\Domain\Fulfilment\Models;

use App\Domain\Compliance\Models\PhysicalSku;
use App\Domain\Inventory\Models\InventoryLot;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class PhysicalOrder extends Model
{
    protected $fillable = [
        'public_id',
        'user_id',
        'physical_sku_id',
        'inventory_lot_id',
        'quantity',
        'total_paise',
        'currency',
        'shipping_city',
        'shipping_pincode',
        'status',
        'reserved_until',
    ];

    protected static function booted(): void
    {
        static::creating(function (PhysicalOrder $order): void {
            if (empty($order->public_id)) {
                $order->public_id = (string) Str::ulid();
            }
        });
    }

    protected function casts(): array
    {
        return ['reserved_until' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sku(): BelongsTo
    {
        return $this->belongsTo(PhysicalSku::class, 'physical_sku_id');
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(InventoryLot::class, 'inventory_lot_id');
    }
}

<?php

namespace App\Domain\Inventory\Models;

use App\Domain\Compliance\Models\PhysicalSku;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryLot extends Model
{
    protected $fillable = [
        'physical_sku_id',
        'warehouse_id',
        'batch_number',
        'expires_on',
        'qa_status',
        'qty_available',
        'qty_reserved',
    ];

    protected function casts(): array
    {
        return ['expires_on' => 'date:Y-m-d'];
    }

    public function sku(): BelongsTo
    {
        return $this->belongsTo(PhysicalSku::class, 'physical_sku_id');
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }
}

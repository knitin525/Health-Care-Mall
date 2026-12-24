<?php

namespace App\Domain\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class OrderLine extends Model
{
    protected $fillable = [
        'order_id',
        'product_id',
        'title_snapshot',
        'license_snapshot',
        'version_snapshot',
        'unit_price_paise',
        'quantity',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function entitlement(): HasOne
    {
        return $this->hasOne(DownloadEntitlement::class);
    }
}

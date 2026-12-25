<?php

namespace App\Domain\Compliance\Models;

use App\Domain\Inventory\Models\InventoryLot;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PhysicalSku extends Model
{
    protected $fillable = [
        'brand_id',
        'sku',
        'slug',
        'title',
        'category',
        'manufacturer_name',
        'legal_seller_name',
        'licence_number',
        'licence_expires_at',
        'pack_size',
        'ingredients_or_specs',
        'warnings',
        'mrp_paise',
        'sale_price_paise',
        'currency',
        'compliance_status',
        'submitted_by_user_id',
        'compliance_reviewer_id',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'licence_expires_at' => 'date:Y-m-d',
            'approved_at' => 'datetime',
        ];
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function lots(): HasMany
    {
        return $this->hasMany(InventoryLot::class);
    }

    public function isSellable(): bool
    {
        if ($this->compliance_status !== 'approved') {
            return false;
        }
        if ($this->compliance_reviewer_id !== null && $this->compliance_reviewer_id === $this->submitted_by_user_id) {
            return false;
        }
        if ($this->licence_expires_at !== null && $this->licence_expires_at->isPast()) {
            return false;
        }
        return true;
    }
}

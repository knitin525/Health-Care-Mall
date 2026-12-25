<?php

namespace App\Domain\Inventory\Models;

use Illuminate\Database\Eloquent\Model;

class InventoryMovement extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'inventory_lot_id',
        'movement_type',
        'quantity_delta',
        'reference_type',
        'reference_id',
        'actor_user_id',
        'created_at',
    ];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}

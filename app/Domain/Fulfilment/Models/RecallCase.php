<?php

namespace App\Domain\Fulfilment\Models;

use Illuminate\Database\Eloquent\Model;

class RecallCase extends Model
{
    protected $fillable = [
        'physical_sku_id',
        'inventory_lot_id',
        'reason',
        'status',
        'initiated_by_user_id',
    ];
}

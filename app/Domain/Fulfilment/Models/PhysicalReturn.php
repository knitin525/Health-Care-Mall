<?php

namespace App\Domain\Fulfilment\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhysicalReturn extends Model
{
    protected $fillable = [
        'physical_order_id',
        'reason',
        'status',
        'qa_disposition',
        'refund_paise',
        'reviewed_by_user_id',
        'notes',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(PhysicalOrder::class, 'physical_order_id');
    }
}

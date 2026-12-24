<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CallEntry extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'dcr_id',
        'contact_id',
        'tour_item_id',
        'occurred_at',
        'visit_purpose',
        'product_master_id',
        'approved_material_ref',
        'outcome',
        'notes',
    ];

    protected function casts(): array
    {
        return ['occurred_at' => 'datetime'];
    }

    public function dcr(): BelongsTo
    {
        return $this->belongsTo(Dcr::class);
    }

    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class);
    }
}

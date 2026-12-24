<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use App\Domain\Tenancy\Models\Membership;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TourPlan extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'membership_id',
        'plan_date',
        'status',
        'version',
        'return_reason',
        'submitted_at',
        'approved_at',
        'approved_by_membership_id',
    ];

    protected function casts(): array
    {
        return [
            'plan_date' => 'date:Y-m-d',
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(Membership::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(TourItem::class)->orderBy('sequence');
    }
}

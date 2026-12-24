<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use App\Domain\Tenancy\Models\Membership;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Dcr extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'membership_id',
        'report_date',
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
            'report_date' => 'date:Y-m-d',
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(Membership::class);
    }

    public function callEntries(): HasMany
    {
        return $this->hasMany(CallEntry::class);
    }
}

<?php

namespace App\Domain\Billing\Models;

use App\Domain\Tenancy\Models\Tenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Subscription extends Model
{
    protected $fillable = [
        'tenant_id',
        'plan_id',
        'provider',
        'provider_subscription_id',
        'status',
        'current_period_starts_at',
        'current_period_ends_at',
        'cancel_at',
        'seat_limit_override',
    ];

    protected function casts(): array
    {
        return [
            'current_period_starts_at' => 'datetime',
            'current_period_ends_at' => 'datetime',
            'cancel_at' => 'datetime',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function effectiveSeatLimit(): int
    {
        return $this->seat_limit_override ?? $this->plan->seat_limit;
    }

    public function isUsable(): bool
    {
        if (! in_array($this->status, ['trialing', 'active'], true)) {
            return false;
        }
        if ($this->current_period_ends_at !== null && $this->current_period_ends_at->isPast()) {
            return false;
        }
        return true;
    }
}

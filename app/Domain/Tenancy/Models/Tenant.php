<?php

namespace App\Domain\Tenancy\Models;

use App\Domain\Billing\Models\Subscription;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

class Tenant extends Model
{
    protected $fillable = [
        'public_id',
        'slug',
        'legal_name',
        'status',
        'timezone',
        'gstin',
    ];

    protected static function booted(): void
    {
        static::creating(function (Tenant $tenant): void {
            if (empty($tenant->public_id)) {
                $tenant->public_id = (string) Str::ulid();
            }
        });
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(Membership::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function activeSubscription(): HasOne
    {
        return $this->hasOne(Subscription::class)
            ->whereIn('status', ['trialing', 'active'])
            ->latestOfMany();
    }

    public function activeSeatCount(): int
    {
        return $this->memberships()->whereIn('status', ['active', 'invited'])->count();
    }
}

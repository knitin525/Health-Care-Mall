<?php

namespace App\Domain\Affiliate\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AffiliateProvider extends Model
{
    protected $fillable = [
        'code',
        'name',
        'allowed_domain',
        'tracking_id',
        'disclosure_text',
        'is_enabled',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'approved_at' => 'datetime',
        ];
    }

    public function offers(): HasMany
    {
        return $this->hasMany(AffiliateOffer::class, 'provider_id');
    }
}

<?php

namespace App\Domain\Affiliate\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AffiliateOffer extends Model
{
    protected $fillable = [
        'provider_id',
        'slug',
        'external_asin_or_id',
        'category',
        'title',
        'editorial_summary',
        'special_url',
        'image_url',
        'status',
        'last_checked_at',
    ];

    protected function casts(): array
    {
        return ['last_checked_at' => 'datetime'];
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(AffiliateProvider::class, 'provider_id');
    }

    public function isLiveEligible(): bool
    {
        if ($this->status !== 'approved' || ! $this->provider?->is_enabled) {
            return false;
        }
        $host = parse_url($this->special_url, PHP_URL_HOST) ?: '';
        $allowed = strtolower($this->provider->allowed_domain);
        return $host !== '' && (strtolower($host) === $allowed || str_ends_with(strtolower($host), '.'.$allowed));
    }
}

<?php

namespace App\Domain\Directory\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Listing extends Model
{
    protected $fillable = [
        'owner_user_id',
        'slug',
        'company_name',
        'category',
        'city',
        'state',
        'website',
        'business_email',
        'business_phone',
        'description',
        'tier',
        'status',
        'is_sponsored',
        'verified_scope',
        'verified_expires_at',
        'verified_by_user_id',
        'verification_notes',
        'private_doc_key',
    ];

    protected function casts(): array
    {
        return [
            'is_sponsored' => 'boolean',
            'verified_expires_at' => 'datetime',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function enquiries(): HasMany
    {
        return $this->hasMany(Enquiry::class);
    }

    public function hasActiveVerification(): bool
    {
        return in_array($this->tier, ['verified', 'featured'], true)
            && $this->status === 'approved'
            && $this->verified_expires_at !== null
            && $this->verified_expires_at->isFuture();
    }
}

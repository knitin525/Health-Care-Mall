<?php

namespace App\Domain\Directory\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enquiry extends Model
{
    protected $fillable = [
        'listing_id',
        'sender_user_id',
        'sender_name',
        'sender_email',
        'sender_company',
        'business_purpose',
        'consent_given',
        'status',
        'ip_hash',
    ];

    protected function casts(): array
    {
        return ['consent_given' => 'boolean'];
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }
}

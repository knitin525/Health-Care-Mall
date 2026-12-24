<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Contact extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'public_id',
        'territory_id',
        'name',
        'contact_type',
        'specialty',
        'organization',
        'phone',
        'email',
        'city',
        'consent_email',
        'consent_messaging',
        'dedupe_key',
        'is_active',
    ];

    protected static function booted(): void
    {
        static::creating(function (Contact $contact): void {
            if (empty($contact->public_id)) {
                $contact->public_id = (string) Str::ulid();
            }
            if (empty($contact->dedupe_key)) {
                $contact->dedupe_key = strtolower(trim($contact->name).'|'.trim((string) $contact->city));
            }
        });
    }

    protected function casts(): array
    {
        return [
            'consent_email' => 'boolean',
            'consent_messaging' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function territory(): BelongsTo
    {
        return $this->belongsTo(Territory::class);
    }
}

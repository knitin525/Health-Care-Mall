<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use App\Domain\Tenancy\Models\Membership;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Expense extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'membership_id',
        'expense_date',
        'category',
        'amount_paise',
        'currency',
        'description',
        'status',
        'return_reason',
        'duplicate_hash',
        'submitted_at',
        'approved_at',
        'approved_by_membership_id',
        'settled_at',
        'settled_by_membership_id',
        'settlement_reference',
    ];

    protected function casts(): array
    {
        return [
            'expense_date' => 'date:Y-m-d',
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
            'settled_at' => 'datetime',
        ];
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(Membership::class);
    }

    public function files(): HasMany
    {
        return $this->hasMany(ExpenseFile::class);
    }

    public static function computeDuplicateHash(int $tenantId, int $membershipId, string $date, string $category, int $amountPaise): string
    {
        return hash('sha256', "{$tenantId}|{$membershipId}|{$date}|{$category}|{$amountPaise}");
    }
}

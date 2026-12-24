<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExpenseFile extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'expense_id',
        'storage_key',
        'original_name',
        'mime_type',
        'size_bytes',
        'sha256_digest',
        'scan_state',
    ];

    public function expense(): BelongsTo
    {
        return $this->belongsTo(Expense::class);
    }
}

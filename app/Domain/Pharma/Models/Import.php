<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Import extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'actor_membership_id',
        'type',
        'file_key',
        'state',
        'total_rows',
        'valid_rows',
        'error_rows',
        'errors',
    ];

    protected function casts(): array
    {
        return ['errors' => 'array'];
    }
}

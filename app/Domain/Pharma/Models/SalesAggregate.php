<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class SalesAggregate extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'period_ym', 'territory_id', 'membership_id', 'actual_value', 'import_id'];
}

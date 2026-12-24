<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Target extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'period_ym', 'territory_id', 'membership_id', 'metric', 'target_value'];
}

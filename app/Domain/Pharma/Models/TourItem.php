<?php

namespace App\Domain\Pharma\Models;

use App\Domain\Tenancy\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TourItem extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'tour_plan_id', 'contact_id', 'sequence', 'purpose', 'notes'];

    public function tourPlan(): BelongsTo
    {
        return $this->belongsTo(TourPlan::class);
    }

    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class);
    }
}

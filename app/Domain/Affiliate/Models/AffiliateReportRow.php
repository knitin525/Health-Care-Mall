<?php

namespace App\Domain\Affiliate\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AffiliateReportRow extends Model
{
    protected $fillable = [
        'provider_id',
        'import_batch_id',
        'external_row_key',
        'report_date',
        'estimated_commission_paise',
        'confirmed_commission_paise',
        'payout_status',
    ];

    protected function casts(): array
    {
        return ['report_date' => 'date:Y-m-d'];
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(AffiliateProvider::class, 'provider_id');
    }
}

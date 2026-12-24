<?php

namespace App\Domain\Commerce\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DownloadEntitlement extends Model
{
    protected $fillable = [
        'order_line_id',
        'user_id',
        'product_id',
        'access_state',
        'download_count',
        'max_downloads',
        'last_downloaded_at',
    ];

    protected function casts(): array
    {
        return ['last_downloaded_at' => 'datetime'];
    }

    public function orderLine(): BelongsTo
    {
        return $this->belongsTo(OrderLine::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function isDownloadable(): bool
    {
        return $this->access_state === 'active'
            && $this->download_count < $this->max_downloads
            && $this->orderLine?->order?->status === 'paid';
    }
}

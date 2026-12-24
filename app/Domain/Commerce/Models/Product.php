<?php

namespace App\Domain\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'public_id',
        'slug',
        'category',
        'title',
        'summary',
        'description',
        'price_paise',
        'currency',
        'license_name',
        'rights_evidence',
        'status',
        'preview_url',
        'version_label',
        'file_key',
        'file_checksum',
        'file_size_bytes',
    ];

    protected static function booted(): void
    {
        static::creating(function (Product $product): void {
            if (empty($product->public_id)) {
                $product->public_id = (string) Str::ulid();
            }
        });
    }
}

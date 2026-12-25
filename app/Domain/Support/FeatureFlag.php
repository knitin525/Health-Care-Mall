<?php

namespace App\Domain\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class FeatureFlag
{
    public static function enabled(string $key): bool
    {
        if (! Schema::hasTable('feature_flags')) {
            return false;
        }

        return (bool) DB::table('feature_flags')->where('key', $key)->value('is_enabled');
    }

    public static function set(string $key, bool $enabled, ?string $description = null): void
    {
        DB::table('feature_flags')->updateOrInsert(
            ['key' => $key],
            [
                'is_enabled' => $enabled,
                'description' => $description,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }
}

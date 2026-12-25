<?php

namespace App\Domain\Compliance\Models;

use Illuminate\Database\Eloquent\Model;

class Brand extends Model
{
    protected $fillable = ['slug', 'name', 'legal_owner', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialPrice extends Model
{
    protected $table = 'material_prices';

    protected $fillable = [
        'material_name',
        'price_per_kg',
        'is_active',
    ];

    protected $casts = [
        'price_per_kg' => 'decimal:2',
        'is_active' => 'boolean',
    ];


    public function setIsActiveAttribute($value): void
    {
        $this->attributes['is_active'] = filter_var(
            $value,
            FILTER_VALIDATE_BOOLEAN
        ) ? 'true' : 'false';
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WasteTransaction extends Model
{
    protected $fillable = [
        'transaction_code',
        'user_id',
        'rvm_machine_id',
        'material_price_id',
        'user_name',
        'machine_name',
        'material_name',
        'weight_kg',
        'price_per_kg',
        'total_price',
        'status',
        'source',
    ];

    protected $casts = [
        'weight_kg' => 'decimal:3',
        'price_per_kg' => 'decimal:2',
        'total_price' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function machine(): BelongsTo
    {
        return $this->belongsTo(RvmMachine::class, 'rvm_machine_id');
    }

    public function materialPrice(): BelongsTo
    {
        return $this->belongsTo(MaterialPrice::class);
    }
}

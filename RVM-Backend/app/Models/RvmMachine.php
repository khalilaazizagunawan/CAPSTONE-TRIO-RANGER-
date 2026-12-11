<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class RvmMachine extends Model
{
    protected $fillable = [
        'name',
        'machine_code',
        'qr_code',
        'location',
        'description',
        'status',
        'capacity_kg',
    ];

    protected $casts = ['capacity_kg' => 'decimal:2'];

    protected static function booted(): void
    {
        static::creating(function (RvmMachine $machine) {
            $machine->machine_code ??= 'RVM-' . strtoupper(Str::random(8));
            $machine->qr_code ??= (string) Str::uuid();
        });
    }
}

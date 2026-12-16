<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaterialPrice;

class MaterialPriceController extends Controller
{
    /**
     * Mengambil daftar harga material yang aktif
     * untuk kebutuhan transaksi setoran Web User.
     */
    public function active()
    {
        $prices = MaterialPrice::query()
            ->whereRaw('"is_active" IS TRUE')
            ->orderBy('material_name')
            ->get([
                'id',
                'material_name',
                'price_per_kg',
            ]);

        return response()->json([
            'message' => 'Daftar harga material berhasil diambil.',
            'data' => $prices,
        ]);
    }
}

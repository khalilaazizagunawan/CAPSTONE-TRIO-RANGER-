<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaterialPrice;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MaterialPriceController extends Controller
{
    /**
     * Menampilkan seluruh harga material untuk admin.
     */
    public function index()
    {
        $prices = MaterialPrice::orderBy('material_name')->paginate(10);

        return response()->json($prices);
    }

    /**
     * Menampilkan hanya material aktif untuk aplikasi Flutter.
     */
    public function active()
    {
        $prices = MaterialPrice::where('is_active', true)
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

    /**
     * Menambahkan harga material.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'material_name' => [
                'required',
                'string',
                'max:100',
                'unique:material_prices,material_name',
            ],
            'price_per_kg' => [
                'required',
                'numeric',
                'min:0',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $price = MaterialPrice::create($validated);

        return response()->json([
            'message' => 'Harga material berhasil ditambahkan.',
            'data' => $price,
        ], 201);
    }

    /**
     * Menampilkan detail harga material.
     */
    public function show(MaterialPrice $materialPrice)
    {
        return response()->json([
            'data' => $materialPrice,
        ]);
    }

    /**
     * Memperbarui harga material.
     */
    public function update(
        Request $request,
        MaterialPrice $materialPrice
    ) {
        $validated = $request->validate([
            'material_name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('material_prices', 'material_name')
                    ->ignore($materialPrice->id),
            ],
            'price_per_kg' => [
                'required',
                'numeric',
                'min:0',
            ],
            'is_active' => [
                'required',
                'boolean',
            ],
        ]);

        $materialPrice->update($validated);

        return response()->json([
            'message' => 'Harga material berhasil diperbarui.',
            'data' => $materialPrice->fresh(),
        ]);
    }

    /**
     * Menghapus harga material.
     */
    public function destroy(MaterialPrice $materialPrice)
    {
        $materialPrice->delete();

        return response()->json([
            'message' => 'Harga material berhasil dihapus.',
        ]);
    }
}

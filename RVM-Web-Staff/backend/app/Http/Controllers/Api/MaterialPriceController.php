<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaterialPrice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MaterialPriceController extends Controller
{
    /**
     * Menampilkan semua harga material.
     */
    public function index()
    {
        $prices = MaterialPrice::orderBy('material_name')
            ->paginate(10);

        return response()->json($prices);
    }

    /**
     * Menampilkan material yang berstatus aktif.
     * Digunakan oleh aplikasi Web User.
     */
    public function active()
    {
        $prices = MaterialPrice::whereRaw('"is_active" IS TRUE')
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
     * Menambahkan harga material baru.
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

        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : true;

        // Simpan nilai boolean menggunakan CAST PostgreSQL.
        $id = DB::table('material_prices')->insertGetId([
            'material_name' => $validated['material_name'],
            'price_per_kg' => $validated['price_per_kg'],
            'is_active' => DB::raw(
                $isActive ? 'TRUE' : 'FALSE'
            ),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $price = MaterialPrice::findOrFail($id);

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
            'message' => 'Detail harga material berhasil diambil.',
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

        $isActive = $request->boolean('is_active');

        // Update menggunakan ekspresi boolean PostgreSQL.
        DB::table('material_prices')
            ->where('id', $materialPrice->id)
            ->update([
                'material_name' => $validated['material_name'],
                'price_per_kg' => $validated['price_per_kg'],
                'is_active' => DB::raw(
                    $isActive ? 'TRUE' : 'FALSE'
                ),
                'updated_at' => now(),
            ]);

        $materialPrice->refresh();

        return response()->json([
            'message' => 'Harga material berhasil diperbarui.',
            'data' => $materialPrice,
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

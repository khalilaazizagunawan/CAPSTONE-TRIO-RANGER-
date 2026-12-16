<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaterialPrice;
use App\Models\RvmMachine;
use App\Models\User;
use App\Models\WasteTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Validation\Rule;

class WasteTransactionController extends Controller
{
    /**
     * Menampilkan daftar transaksi.
     */
    public function index(Request $request)
    {
        $query = WasteTransaction::query()
            ->latest();

        // Filter status transaksi
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter berdasarkan tanggal
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // Pencarian kode, pengguna, mesin, atau material
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', "%{$search}%")
                    ->orWhere('user_name', 'like', "%{$search}%")
                    ->orWhere('machine_name', 'like', "%{$search}%")
                    ->orWhere('material_name', 'like', "%{$search}%");
            });
        }

        return response()->json(
            $query->paginate(10)
        );
    }


    /** Riwayat transaksi hanya untuk akun yang sedang login. */
    public function myTransactions(Request $request)
    {
        return response()->json(
            WasteTransaction::where('user_id', $request->user()->id)
                ->latest()
                ->paginate(10)
        );
    }

    /** Membuat setoran simulasi/manual atau transaksi dari perangkat. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'rvm_machine_id' => ['required','integer','exists:rvm_machines,id'],
            'material_price_id' => ['required','integer','exists:material_prices,id'],
            'weight_kg' => ['required','numeric','gt:0','max:9999999.999'],
            'source' => ['sometimes','in:manual,esp32'],
        ]);

        $machine = RvmMachine::whereKey($validated['rvm_machine_id'])->where('status','active')->first();
        if (!$machine) return response()->json(['message' => 'Mesin tidak ditemukan atau sedang tidak aktif.'], 422);
        $material = MaterialPrice::whereKey($validated['material_price_id'])->whereRaw('"is_active" IS TRUE')->first();
        if (!$material) return response()->json(['message' => 'Material tidak ditemukan atau sedang tidak aktif.'], 422);

        $user = $request->user();
        $weight = round((float) $validated['weight_kg'], 3);
        $price = (float) $material->price_per_kg;
        $total = round($weight * $price, 2);
        $source = $validated['source'] ?? 'esp32';
        if ($source === 'manual' && ! config('rvm.manual_simulation_enabled', true)) {
            return response()->json(['message' => 'Mode simulasi manual sedang dinonaktifkan.'], 403);
        }

        $transaction = DB::transaction(function () use ($user, $machine, $material, $weight, $price, $total, $source) {
            $transaction = WasteTransaction::create([
                'transaction_code' => 'TRX-' . now()->format('YmdHis') . '-' . Str::upper(Str::random(5)),
                'user_id' => $user->id,
                'rvm_machine_id' => $machine->id,
                'material_price_id' => $material->id,
                'user_name' => $user->name,
                'machine_name' => $machine->name,
                'material_name' => $material->material_name,
                'weight_kg' => $weight,
                'price_per_kg' => $price,
                'total_price' => $total,
                'status' => $source === 'manual' ? 'completed' : 'pending',
                'source' => $source,
            ]);

            if ($source === 'manual') {
                $wallet = Wallet::firstOrCreate(['user_id' => $user->id], ['balance' => 0]);
                $wallet = Wallet::whereKey($wallet->id)->lockForUpdate()->first();
                $wallet->balance = round((float) $wallet->balance + $total, 2);
                $wallet->save();
                WalletTransaction::create([
                    'wallet_id' => $wallet->id,
                    'waste_transaction_id' => $transaction->id,
                    'type' => 'credit',
                    'amount' => $total,
                    'balance_after' => $wallet->balance,
                    'description' => 'Reward setoran ' . $transaction->transaction_code,
                ]);
            }
            return $transaction;
        });

        return response()->json([
            'message' => $source === 'manual' ? 'Setoran simulasi berhasil diselesaikan dan reward masuk ke Wallet.' : 'Transaksi perangkat berhasil diterima dan menunggu verifikasi.',
            'data' => $transaction->fresh(),
        ], 201);
    }

    /** Wallet pengguna yang sedang login beserta ledger reward. */
    public function myWallet(Request $request)
    {
        $wallet = Wallet::firstOrCreate(['user_id' => $request->user()->id], ['balance' => 0]);
        return response()->json([
            'balance' => $wallet->balance,
            'transactions' => $wallet->transactions()->with('wasteTransaction:id,transaction_code,material_name')->latest()->paginate(10),
        ]);
    }

    /** Detail transaksi milik pengguna yang sedang login. */
    public function myTransactionDetail(Request $request, WasteTransaction $wasteTransaction)
    {
        abort_unless($wasteTransaction->user_id === $request->user()->id, 404);
        return response()->json(['data' => $wasteTransaction]);
    }

    /**
     * Menampilkan detail transaksi.
     */
    public function show(WasteTransaction $wasteTransaction)
    {
        return response()->json([
            'data' => $wasteTransaction,
        ]);
    }

    /**
     * Mengubah status transaksi.
     */
    public function updateStatus(Request $request, WasteTransaction $wasteTransaction)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['pending', 'completed', 'failed']),
            ],
        ]);
        if ($wasteTransaction->status === 'completed' && $validated['status'] !== 'completed') {
            return response()->json(['message' => 'Transaksi completed tidak dapat diturunkan statusnya karena reward sudah masuk Wallet.'], 422);
        }

        DB::transaction(function () use ($wasteTransaction, $validated) {
            $wasteTransaction->update(['status' => $validated['status']]);
            if ($validated['status'] === 'completed' && $wasteTransaction->user_id) {
                $wallet = Wallet::firstOrCreate(['user_id' => $wasteTransaction->user_id], ['balance' => 0]);
                $wallet = Wallet::whereKey($wallet->id)->lockForUpdate()->first();
                $alreadyCredited = WalletTransaction::where('waste_transaction_id', $wasteTransaction->id)->exists();
                if (! $alreadyCredited) {
                    $wallet->balance = round((float) $wallet->balance + (float) $wasteTransaction->total_price, 2);
                    $wallet->save();
                    WalletTransaction::create([
                        'wallet_id' => $wallet->id,
                        'waste_transaction_id' => $wasteTransaction->id,
                        'type' => 'credit',
                        'amount' => $wasteTransaction->total_price,
                        'balance_after' => $wallet->balance,
                        'description' => 'Reward setoran ' . $wasteTransaction->transaction_code,
                    ]);
                }
            }
        });

        return response()->json([
            'message' => 'Status transaksi berhasil diperbarui.',
            'data' => $wasteTransaction->fresh(),
        ]);
    }
}

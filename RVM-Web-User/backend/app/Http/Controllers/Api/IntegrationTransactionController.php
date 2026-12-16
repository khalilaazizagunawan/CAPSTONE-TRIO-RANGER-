<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WasteTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Validation\Rule;

class IntegrationTransactionController extends Controller
{
    private function authorizeService(Request $request): void
    {
        $expected = (string) config('services.integration.token');
        $provided = (string) $request->header('X-Integration-Token');
        abort_if($expected === '' || $provided === '' || ! hash_equals($expected, $provided), 401, 'Service token tidak valid.');
    }

    public function index(Request $request): JsonResponse
    {
        $this->authorizeService($request);
        $query = WasteTransaction::query()->latest();
        foreach (['status', 'date_from', 'date_to'] as $field) {
            if ($request->filled($field)) {
                if ($field === 'date_from') $query->whereDate('created_at', '>=', $request->input($field));
                elseif ($field === 'date_to') $query->whereDate('created_at', '<=', $request->input($field));
                else $query->where('status', $request->input($field));
            }
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(fn ($q) => $q->where('transaction_code','like',"%{$s}%")->orWhere('user_name','like',"%{$s}%")->orWhere('machine_name','like',"%{$s}%")->orWhere('material_name','like',"%{$s}%"));
        }
        return response()->json($query->paginate((int) $request->input('per_page', 10)));
    }

    public function show(Request $request, WasteTransaction $wasteTransaction): JsonResponse
    {
        $this->authorizeService($request);
        return response()->json(['data' => $wasteTransaction]);
    }

    public function updateStatus(Request $request, WasteTransaction $wasteTransaction): JsonResponse
    {
        $this->authorizeService($request);
        $validated = $request->validate(['status' => ['required', Rule::in(['pending','completed','failed'])]]);
        if ($wasteTransaction->status === 'completed' && $validated['status'] !== 'completed') {
            return response()->json(['message' => 'Transaksi completed tidak dapat diturunkan statusnya.'], 422);
        }
        DB::transaction(function () use ($wasteTransaction, $validated) {
            $locked = WasteTransaction::whereKey($wasteTransaction->id)->lockForUpdate()->firstOrFail();
            $locked->update(['status' => $validated['status']]);
            if ($validated['status'] === 'completed' && $locked->user_id) {
                $wallet = Wallet::firstOrCreate(['user_id' => $locked->user_id], ['balance' => 0]);
                $wallet = Wallet::whereKey($wallet->id)->lockForUpdate()->first();
                if (! WalletTransaction::where('waste_transaction_id', $locked->id)->exists()) {
                    $wallet->balance = round((float) $wallet->balance + (float) $locked->total_price, 2);
                    $wallet->save();
                    WalletTransaction::create(['wallet_id' => $wallet->id, 'waste_transaction_id' => $locked->id, 'type' => 'credit', 'amount' => $locked->total_price, 'balance_after' => $wallet->balance, 'description' => 'Reward setoran ' . $locked->transaction_code]);
                }
            }
        });
        return response()->json(['message' => 'Status transaksi berhasil diperbarui.', 'data' => $wasteTransaction->fresh()]);
    }
}

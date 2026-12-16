<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\RvmMachine;
use App\Models\WasteTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\PersonalAccessToken;

class DashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        $completed = WasteTransaction::where('status', 'completed');

        return response()->json([
            'total_users' => User::where('role', 'user')->count(),
            'admins_count' => User::where('role', 'admin')->count(),
            'active_tokens' => PersonalAccessToken::count(),
            'total_machines' => RvmMachine::count(),
            'active_machines' => RvmMachine::where('status', 'active')->count(),
            'total_transactions' => WasteTransaction::count(),
            'completed_transactions' => (clone $completed)->count(),
            'pending_transactions' => WasteTransaction::where('status', 'pending')->count(),
            'total_weight_kg' => (float) (clone $completed)->sum('weight_kg'),
            'total_incentive' => (float) (clone $completed)->sum('total_price'),
        ]);
    }

    public function analytics(Request $request): JsonResponse
    {
        $period = $request->query('period', 'weekly');
        if (!in_array($period, ['daily', 'weekly', 'monthly', 'yearly'], true)) {
            $period = 'weekly';
        }

        $now = now();
        $start = match ($period) {
            'daily' => $now->copy()->subDays(6)->startOfDay(),
            'weekly' => $now->copy()->subWeeks(7)->startOfWeek(),
            'monthly' => $now->copy()->subMonths(11)->startOfMonth(),
            'yearly' => $now->copy()->subYears(4)->startOfYear(),
        };

        $transactions = WasteTransaction::where('status', 'completed')
            ->where('created_at', '>=', $start)
            ->get(['material_name', 'weight_kg', 'total_price', 'created_at']);

        $bucketFormat = match ($period) {
            'daily' => 'Y-m-d',
            'weekly' => 'o-W',
            'monthly' => 'Y-m',
            'yearly' => 'Y',
        };
        $labelFormat = match ($period) {
            'daily' => 'd M',
            'weekly' => '\M\i\n\g\g\u W',
            'monthly' => 'M Y',
            'yearly' => 'Y',
        };

        $buckets = [];
        $cursor = $start->copy();
        $end = $now->copy();
        while ($cursor <= $end) {
            $key = $cursor->format($bucketFormat);
            $buckets[$key] = [
                'key' => $key,
                'label' => $period === 'weekly' ? 'W' . $cursor->weekOfYear : $cursor->translatedFormat($labelFormat),
                'transactions' => 0,
                'weight_kg' => 0.0,
                'incentive' => 0.0,
                'pet_weight_kg' => 0.0,
                'other_bottles_weight_kg' => 0.0,
            ];
            $cursor->add(match ($period) {
                'daily' => '1 day',
                'weekly' => '1 week',
                'monthly' => '1 month',
                'yearly' => '1 year',
            });
        }

        $materials = [];
        foreach ($transactions as $transaction) {
            $date = Carbon::parse($transaction->created_at);
            $key = $period === 'weekly' ? $date->format('o-W') : $date->format($bucketFormat);
            if (isset($buckets[$key])) {
                $buckets[$key]['transactions']++;
                $buckets[$key]['weight_kg'] += (float) $transaction->weight_kg;
                $buckets[$key]['incentive'] += (float) $transaction->total_price;
                $materialLabel = mb_strtolower((string) ($transaction->material_name ?? ''));
                if (str_contains($materialLabel, 'pet')) {
                    $buckets[$key]['pet_weight_kg'] += (float) $transaction->weight_kg;
                } elseif (str_contains($materialLabel, 'botol')) {
                    $buckets[$key]['other_bottles_weight_kg'] += (float) $transaction->weight_kg;
                }
            }

            $material = $transaction->material_name ?: 'Lainnya';
            if (!isset($materials[$material])) {
                $materials[$material] = ['name' => $material, 'transactions' => 0, 'weight_kg' => 0.0];
            }
            $materials[$material]['transactions']++;
            $materials[$material]['weight_kg'] += (float) $transaction->weight_kg;
        }

        return response()->json([
            'period' => $period,
            'summary' => [
                'total_transactions' => $transactions->count(),
                'total_weight_kg' => round($transactions->sum(fn ($row) => (float) $row->weight_kg), 3),
                'total_incentive' => round($transactions->sum(fn ($row) => (float) $row->total_price), 2),
            ],
            'trend' => array_values($buckets),
            'materials' => array_values($materials),
        ]);
    }
}

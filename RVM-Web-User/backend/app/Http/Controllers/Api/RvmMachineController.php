<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RvmMachine;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class RvmMachineController extends Controller
{
    // Daftar semua mesin
    public function index(): JsonResponse
    {
        $machines = RvmMachine::latest()->get()->map(function ($machine) {
            $weight = (float) \App\Models\WasteTransaction::where('rvm_machine_id', $machine->id)->where('status', 'completed')->sum('weight_kg');
            $capacity = max(0.01, (float) ($machine->capacity_kg ?: 100));
            $machine->fill_weight_kg = round($weight, 3);
            $machine->fill_transactions_count = \App\Models\WasteTransaction::where('rvm_machine_id', $machine->id)->where('status', 'completed')->count();
            $machine->fill_percentage = round(($weight / $capacity) * 100, 1);
            $machine->fill_status = $weight >= $capacity ? 'full' : ($weight >= $capacity * .8 ? 'almost_full' : ($weight >= $capacity * .5 ? 'filling' : 'normal'));
            return $machine;
        });
        return response()->json(['message' => 'Daftar mesin RVM', 'data' => $machines]);
    }

    // Tambah mesin baru
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive',
            'capacity_kg' => 'sometimes|required|numeric|gt:0|max:999999',
        ]);

        $machine = RvmMachine::create($validated);

        return response()->json([
            'message' => 'Mesin RVM berhasil dibuat.',
            'data' => $machine,
        ], 201);
    }

    // Detail mesin
    public function show(RvmMachine $machine): JsonResponse
    {
        return response()->json([
            'data' => $machine,
        ]);
    }

    // Ubah mesin
    public function update(
        Request $request,
        RvmMachine $machine
    ): JsonResponse {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:100',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive',
            'capacity_kg' => 'sometimes|required|numeric|gt:0|max:999999',
        ]);

        $machine->update($validated);

        return response()->json([
            'message' => 'Mesin berhasil diperbarui.',
            'data' => $machine->fresh(),
        ]);
    }

    // Hapus mesin
    public function destroy(RvmMachine $machine): JsonResponse
    {
        $machine->delete();

        return response()->json([
            'message' => 'Mesin berhasil dihapus.',
        ]);
    }

    // Validasi QR dari aplikasi Flutter melalui Backend Staff.
    // Data mesin dan QR hanya bersumber dari database Staff.
    public function scan(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'qr_code' => ['required', 'string', 'max:255'],
        ]);

        $baseUrl = rtrim((string) config('services.staff_backend.url'), '/');
        $token = (string) config('services.staff_backend.token');

        if ($baseUrl === '' || $token === '') {
            return response()->json([
                'message' => 'Integrasi Backend Staff belum dikonfigurasi.',
            ], 503);
        }

        try {
            $remoteResponse = Http::acceptJson()
                ->withHeaders(['X-Integration-Token' => $token])
                ->timeout(15)
                ->post($baseUrl . '/api/integration/machines/validate-qr', [
                    'qr_code' => $validated['qr_code'],
                ]);

            return response()->json(
                $remoteResponse->json() ?? [
                    'message' => 'Backend Staff mengembalikan respons yang tidak valid.',
                ],
                $remoteResponse->status()
            );
        } catch (\Illuminate\Http\Client\ConnectionException $exception) {
            report($exception);

            return response()->json([
                'message' => 'Backend Staff tidak dapat dihubungi. Pastikan server Staff berjalan.',
            ], 503);
        }
    }

    // Generate QR Code untuk admin
    public function qr(RvmMachine $machine)
    {
        $userUrl = rtrim(config('rvm.user_frontend_url'), '/')
            . '/start?code=' . urlencode($machine->qr_code);

        $qrCode = QrCode::format('svg')
            ->size(300)
            ->margin(2)
            ->generate($userUrl);

        // Hapus deklarasi XML agar SVG dapat ditampilkan
        $qrCode = preg_replace('/<\?xml.*?\?>\s*/', '', $qrCode);

        return response($qrCode, 200)
            ->header('Content-Type', 'image/svg+xml')
            ->header('Cache-Control', 'no-store');
    }
}

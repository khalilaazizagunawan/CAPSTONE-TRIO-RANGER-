<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RvmMachine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IntegrationMachineController extends Controller
{
    /**
     * Validasi QR dari Backend User. Data mesin hanya dibaca dari database Staff.
     */
    public function validateQr(Request $request): JsonResponse
    {
        $expected = (string) config('services.user_backend.token');
        $provided = (string) $request->header('X-Integration-Token');

        abort_if(
            $expected === '' ||
            $provided === '' ||
            ! hash_equals($expected, $provided),
            401,
            'Service token tidak valid.'
        );

        $validated = $request->validate([
            'qr_code' => ['required', 'string', 'max:255'],
        ]);

        $machine = RvmMachine::query()
            ->where('qr_code', $validated['qr_code'])
            ->first();

        if (! $machine) {
            return response()->json([
                'message' => 'QR Code tidak terdaftar.',
            ], 404);
        }

        if ($machine->status !== 'active') {
            return response()->json([
                'message' => 'Mesin RVM sedang tidak aktif.',
            ], 422);
        }

        return response()->json([
            'message' => 'QR Code berhasil divalidasi.',
            'data' => [
                'id' => $machine->id,
                'name' => $machine->name,
                'machine_code' => $machine->machine_code,
                'location' => $machine->location,
                'status' => $machine->status,
            ],
        ]);
    }
}

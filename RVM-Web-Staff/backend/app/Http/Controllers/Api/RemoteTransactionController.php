<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class RemoteTransactionController extends Controller
{
    private function remote()
    {
        $base = rtrim((string) config('services.user_backend.url'), '/');
        $token = (string) config('services.user_backend.token');
        abort_if($base === '' || $token === '', 503, 'Integrasi Backend User belum dikonfigurasi.');
        return Http::acceptJson()->withHeaders(['X-Integration-Token' => $token])->timeout(20)->baseUrl($base . '/api/integration');
    }

    public function index(Request $request)
    {
        $response = $this->remote()->get('/transactions', $request->only(['search','status','date_from','date_to','page','per_page']));
        return response()->json($response->json(), $response->status());
    }

    public function show(Request $request, string $transactionId)
    {
        $response = $this->remote()->get('/transactions/' . urlencode($transactionId));
        return response()->json($response->json(), $response->status());
    }

    public function updateStatus(Request $request, string $transactionId)
    {
        $validated = $request->validate(['status' => 'required|in:pending,completed,failed']);
        $response = $this->remote()->patch('/transactions/' . urlencode($transactionId) . '/status', $validated);
        return response()->json($response->json(), $response->status());
    }
}

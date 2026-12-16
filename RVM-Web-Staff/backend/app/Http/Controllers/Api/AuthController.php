<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Register a new user account. Registration always creates a
     * regular "user" role — the role cannot be self-assigned.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => $request->validated('password'),
            'role' => 'user',
        ]);

        $user->update(['user_number' => 'USR-' . str_pad((string) $user->id, 6, '0', STR_PAD_LEFT)]);
        $user->wallet()->firstOrCreate([], ['balance' => 0]);

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => new UserResource($user->fresh()),
            'token' => $token,
        ], 201);
    }

    /**
     * Authenticate a user and issue an API token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if (! $user->user_number) { $user->update(['user_number' => 'USR-' . str_pad((string) $user->id, 6, '0', STR_PAD_LEFT)]); }
        $user->wallet()->firstOrCreate([], ['balance' => 0]);
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => new UserResource($user->fresh()),
            'token' => $token,
        ]);
    }

    /**
     * Revoke the token used for the current request.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->user_number) { $user->update(['user_number' => 'USR-' . str_pad((string) $user->id, 6, '0', STR_PAD_LEFT)]); }
        $user->wallet()->firstOrCreate([], ['balance' => 0]);
        return response()->json(['user' => new UserResource($user->fresh())]);
    }
}

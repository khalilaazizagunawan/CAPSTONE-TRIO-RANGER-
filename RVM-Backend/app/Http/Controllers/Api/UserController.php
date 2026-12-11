<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class UserController extends Controller
{
    /**
     * List all users, paginated (15 per page).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = User::query();
        if ($request->filled('role') && in_array($request->query('role'), ['admin', 'user'], true)) {
            $query->where('role', $request->query('role'));
        }
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('user_number', 'like', "%{$search}%");
            });
        }
        $users = $query->latest()->paginate(15)->withQueryString();

        return UserResource::collection($users);
    }

    /**
     * Create a new user (admin only).
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());
        $user->update(['user_number' => 'USR-' . str_pad((string) $user->id, 6, '0', STR_PAD_LEFT)]);
        if ($user->role === 'user') { $user->wallet()->firstOrCreate([], ['balance' => 0]); }

        return response()->json(['user' => new UserResource($user)], 201);
    }

    /**
     * Show a single user.
     */
    public function show(User $user): JsonResponse
    {
        return response()->json(['user' => new UserResource($user)]);
    }

    /**
     * Update a user.
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $user->update($request->validated());

        return response()->json(['user' => new UserResource($user)]);
    }

    /**
     * Delete a user. An admin cannot delete their own account.
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json(['message' => 'You cannot delete your own account.'], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(null, 204);
    }
}

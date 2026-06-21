<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Organization;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private ActivityLogService $activity) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request) {
            $org = Organization::create([
                'name' => $request->organization_name,
                'slug' => Str::slug($request->organization_name) . '-' . Str::lower(Str::random(5)),
            ]);

            // The person who creates the org owns it.
            return User::create([
                'organization_id' => $org->id,
                'name'            => $request->name,
                'email'           => $request->email,
                'password'        => $request->password,
                'role'            => 'super_admin',
                'status'          => 'active',
            ]);
        });

        $this->activity->log($user, 'user_registered', null, null, ['email' => $user->email]);
        $token = $user->createToken('web')->plainTextToken;

        return response()->json([
            'user'  => new UserResource($user->load('organization')),
            'token' => $token,
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($user->status === 'disabled') {
            throw ValidationException::withMessages([
                'email' => ['This account has been disabled. Contact your administrator.'],
            ]);
        }

        $token = $user->createToken('web')->plainTextToken;
        $this->activity->log($user, 'user_logged_in');

        return response()->json([
            'user'  => new UserResource($user->load('organization')),
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out.']);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('organization'));
    }
}

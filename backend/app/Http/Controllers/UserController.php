<?php

namespace App\Http\Controllers;

use App\Http\Requests\InviteUserRequest;
use App\Http\Resources\UserResource;
use App\Models\Invitation;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function __construct(private ActivityLogService $activity) {}

    public function index(Request $request): JsonResponse
    {
        abort_unless($request->user()->isAdmin(), 403);

        $query = User::where('organization_id', $request->user()->organization_id);

        if ($search = $request->string('search')->trim()->value()) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }
        if ($role = $request->string('role')->value()) {
            $query->where('role', $role);
        }
        if ($status = $request->string('status')->value()) {
            $query->where('status', $status);
        }

        return UserResource::collection($query->latest()->paginate(20))->response();
    }

    /**
     * Lightweight list of organization members, available to any authenticated
     * user so they can pick people to share documents with. Excludes self and
     * disabled accounts.
     */
    public function members(Request $request): JsonResponse
    {
        $query = User::where('organization_id', $request->user()->organization_id)
            ->where('id', '!=', $request->user()->id)
            ->where('status', '!=', 'disabled');

        if ($search = $request->string('search')->trim()->value()) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }

        return UserResource::collection($query->orderBy('name')->limit(50)->get())->response();
    }

    public function invite(InviteUserRequest $request): JsonResponse
    {
        // Fall back to the org's configured default role when none is supplied.
        $role = $request->role ?: $request->user()->organization->setting('default_role', 'staff');

        $invitation = Invitation::create([
            'organization_id' => $request->user()->organization_id,
            'email'           => $request->email,
            'role'            => $role,
            'invited_by'      => $request->user()->id,
            'token'           => Str::random(48),
            'status'          => 'pending',
            'expires_at'      => now()->addDays(7),
        ]);

        $this->activity->log($request->user(), 'user_invited', null, null, [
            'email' => $request->email, 'role' => $role,
        ]);

        // ponytail: invite link returned in response; wire real mail when SMTP is configured.
        return response()->json([
            'message'    => 'Invitation created.',
            'invitation' => $invitation,
            'invite_url' => config('app.frontend_url', env('FRONTEND_URL')) . '/register?invite=' . $invitation->token,
        ], 201);
    }

    public function updateRole(Request $request, User $user): JsonResponse
    {
        $this->authorize('manage', $user);

        $data = $request->validate([
            'role' => ['required', Rule::in(['super_admin', 'admin', 'manager', 'staff', 'viewer'])],
        ]);

        $user->update($data);
        $this->activity->log($request->user(), 'user_role_updated', null, null, [
            'user_id' => $user->id, 'role' => $data['role'],
        ]);

        return response()->json(['message' => 'Role updated.', 'user' => new UserResource($user)]);
    }

    public function disable(Request $request, User $user): JsonResponse
    {
        $this->authorize('manage', $user);
        $user->update(['status' => $user->status === 'disabled' ? 'active' : 'disabled']);
        $user->tokens()->delete(); // kick active sessions when disabling

        return response()->json(['message' => 'User status updated.', 'user' => new UserResource($user)]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $this->authorize('manage', $user);
        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }
}

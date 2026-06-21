<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminSettingsController extends Controller
{
    public function __construct(private ActivityLogService $activity) {}

    public function show(Request $request): JsonResponse
    {
        abort_unless($request->user()->isAdmin(), 403);
        $org = $request->user()->organization;

        return response()->json([
            'organization' => [
                'name'          => $org->name,
                'slug'          => $org->slug,
                'storage_limit' => (int) $org->storage_limit,
            ],
            'settings' => array_merge([
                'allowed_extensions' => config('clouddocs.allowed_extensions'),
                'max_file_size_kb'   => config('clouddocs.max_file_size_kb'),
                'default_role'       => 'staff',
                'sharing_policy'     => 'organization',
                'security_policy'    => 'standard',
            ], $org->settings ?? []),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        abort_unless($request->user()->isAdmin(), 403);

        $data = $request->validate([
            'name'             => ['sometimes', 'string', 'max:255'],
            'storage_limit'    => ['sometimes', 'integer', 'min:0'],
            'default_role'     => ['sometimes', 'in:admin,manager,staff,viewer'],
            'sharing_policy'   => ['sometimes', 'in:restricted,organization,public'],
            'security_policy'  => ['sometimes', 'in:standard,strict'],
            'max_file_size_kb' => ['sometimes', 'integer', 'min:1024'],
        ]);

        $org = $request->user()->organization;
        $org->update(array_filter([
            'name'          => $data['name'] ?? null,
            'storage_limit' => $data['storage_limit'] ?? null,
        ], fn ($v) => $v !== null));

        $org->update(['settings' => array_merge($org->settings ?? [], collect($data)
            ->only(['default_role', 'sharing_policy', 'security_policy', 'max_file_size_kb'])->toArray())]);

        $this->activity->log($request->user(), 'settings_updated', null, null, ['fields' => array_keys($data)]);

        return response()->json(['message' => 'Settings updated.']);
    }

    public function storage(Request $request): JsonResponse
    {
        abort_unless($request->user()->isAdmin(), 403);
        $orgId = $request->user()->organization_id;
        $base = Document::forOrganization($orgId);

        $byType = (clone $base)->where('is_deleted', false)
            ->select('file_type', DB::raw('sum(file_size) as size'), DB::raw('count(*) as count'))
            ->groupBy('file_type')->orderByDesc('size')->get()
            ->map(fn ($r) => ['type' => strtoupper($r->file_type), 'size' => (int) $r->size, 'count' => (int) $r->count]);

        $byUser = (clone $base)->where('is_deleted', false)
            ->select('owner_id', DB::raw('sum(file_size) as size'), DB::raw('count(*) as count'))
            ->groupBy('owner_id')->orderByDesc('size')->limit(10)->get()
            ->map(fn ($r) => [
                'user'  => optional(User::find($r->owner_id))->name ?? 'Unknown',
                'size'  => (int) $r->size,
                'count' => (int) $r->count,
            ]);

        $largest = (clone $base)->where('is_deleted', false)
            ->orderByDesc('file_size')->limit(10)->get(['id', 'title', 'file_type', 'file_size'])
            ->map(fn ($d) => ['id' => $d->id, 'title' => $d->title, 'type' => strtoupper($d->file_type), 'size' => (int) $d->file_size]);

        return response()->json([
            'used'          => (int) (clone $base)->where('is_deleted', false)->sum('file_size'),
            'limit'         => (int) $request->user()->organization->storage_limit,
            'trashed_size'  => (int) (clone $base)->where('is_deleted', true)->sum('file_size'),
            'by_type'       => $byType,
            'by_user'       => $byUser,
            'largest_files' => $largest,
        ]);
    }
}

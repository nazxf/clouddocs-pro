<?php

namespace App\Http\Controllers;

use App\Http\Resources\ActivityLogResource;
use App\Http\Resources\DocumentResource;
use App\Models\ActivityLog;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();
        $orgId = $user->organization_id;
        $base = Document::forOrganization($orgId);

        return response()->json([
            'total_documents'   => (clone $base)->where('is_deleted', false)->count(),
            'storage_used'      => (int) (clone $base)->where('is_deleted', false)->sum('file_size'),
            'storage_limit'     => (int) $user->organization->storage_limit,
            'uploaded_this_month' => (clone $base)->where('is_deleted', false)
                ->where('created_at', '>=', now()->startOfMonth())->count(),
            'shared_documents'  => DB::table('document_permissions')
                ->join('documents', 'documents.id', '=', 'document_permissions.document_id')
                ->where('documents.organization_id', $orgId)
                ->distinct('document_permissions.document_id')->count('document_permissions.document_id'),
            'deleted_documents' => (clone $base)->where('is_deleted', true)->count(),
        ]);
    }

    public function recentDocuments(Request $request): JsonResponse
    {
        $docs = Document::with(['owner', 'folder'])
            ->forOrganization($request->user()->organization_id)
            ->where('is_deleted', false)
            ->latest('updated_at')
            ->limit(8)
            ->get();

        return DocumentResource::collection($docs)->response();
    }

    public function recentActivity(Request $request): JsonResponse
    {
        $logs = ActivityLog::with(['user', 'document'])
            ->where('organization_id', $request->user()->organization_id)
            ->latest()
            ->limit(10)
            ->get();

        return ActivityLogResource::collection($logs)->response();
    }

    public function charts(Request $request): JsonResponse
    {
        $orgId = $request->user()->organization_id;
        $base = Document::forOrganization($orgId)->where('is_deleted', false);

        // File-type distribution.
        $byType = (clone $base)
            ->select('file_type', DB::raw('count(*) as count'), DB::raw('sum(file_size) as size'))
            ->groupBy('file_type')
            ->get()
            ->map(fn ($r) => ['type' => strtoupper($r->file_type), 'count' => (int) $r->count, 'size' => (int) $r->size]);

        // Upload trend: last 6 months.
        $trend = collect(range(5, 0))->map(function ($i) use ($orgId) {
            $month = Carbon::now()->startOfMonth()->subMonths($i);
            $count = Document::forOrganization($orgId)
                ->whereBetween('created_at', [$month, (clone $month)->endOfMonth()])
                ->count();
            return ['month' => $month->format('M'), 'uploads' => $count];
        });

        return response()->json([
            'file_types'   => $byType,
            'upload_trend' => $trend,
            'storage'      => [
                'used'  => (int) (clone $base)->sum('file_size'),
                'limit' => (int) $request->user()->organization->storage_limit,
            ],
        ]);
    }
}

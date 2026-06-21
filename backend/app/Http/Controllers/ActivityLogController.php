<?php

namespace App\Http\Controllers;

use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ActivityLog::with(['user', 'document'])
            ->where('organization_id', $request->user()->organization_id);

        // Staff/viewers only see their own actions; managers+ see the whole org.
        if (! $request->user()->isManager()) {
            $query->where('user_id', $request->user()->id);
        }

        if ($action = $request->string('action')->value()) {
            $query->where('action', $action);
        }
        if ($request->filled('user_id')) {
            $query->where('user_id', $request->integer('user_id'));
        }
        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->date('from'));
        }
        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->date('to'));
        }

        return ActivityLogResource::collection($query->latest()->paginate(25))->response();
    }
}

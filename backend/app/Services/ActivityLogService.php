<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;

class ActivityLogService
{
    /**
     * Record a sensitive action. Captures IP + user agent from the request.
     */
    public function log(
        User $user,
        string $action,
        ?int $documentId = null,
        ?int $folderId = null,
        array $metadata = []
    ): ActivityLog {
        $request = request();

        return ActivityLog::create([
            'organization_id' => $user->organization_id,
            'user_id'         => $user->id,
            'document_id'     => $documentId,
            'folder_id'       => $folderId,
            'action'          => $action,
            'metadata'        => $metadata ?: null,
            'ip_address'      => $request?->ip(),
            'user_agent'      => $request instanceof Request ? substr((string) $request->userAgent(), 0, 255) : null,
        ]);
    }
}

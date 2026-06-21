<?php

namespace App\Http\Controllers;

use App\Http\Requests\ShareDocumentRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use App\Models\DocumentPermission;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShareController extends Controller
{
    public function __construct(private ActivityLogService $activity) {}

    /** Documents shared with the current user by others. */
    public function sharedWithMe(Request $request): JsonResponse
    {
        $user = $request->user();

        $docs = Document::with(['owner', 'folder', 'permissions' => fn ($q) => $q->where('user_id', $user->id)])
            ->forOrganization($user->organization_id)
            ->where('is_deleted', false)
            ->where('owner_id', '!=', $user->id)
            ->whereHas('permissions', fn ($q) => $q->where('user_id', $user->id))
            ->latest()
            ->paginate(15);

        return DocumentResource::collection($docs)->response();
    }

    /** Grant or update a permission for a user on a document. */
    public function share(ShareDocumentRequest $request, Document $document): JsonResponse
    {
        $this->authorize('share', $document);

        // Match on (document, user) only so re-sharing UPDATES the single grant
        // instead of leaving a duplicate row that a later revoke wouldn't remove.
        $permission = DocumentPermission::updateOrCreate(
            [
                'document_id' => $document->id,
                'user_id'     => $request->user_id,
            ],
            [
                'permission' => $request->permission,
                'granted_by' => $request->user()->id,
                'expires_at' => $request->expires_at,
            ]
        );

        $this->activity->log($request->user(), 'document_shared', $document->id, null, [
            'shared_with' => $request->user_id,
            'permission'  => $request->permission,
        ]);

        return response()->json([
            'message'    => 'Document shared.',
            'permission' => $permission->load('user'),
        ], 201);
    }

    public function updatePermission(Request $request, DocumentPermission $documentPermission): JsonResponse
    {
        $this->authorize('share', $documentPermission->document);

        $data = $request->validate([
            'permission' => ['required', 'in:view,comment,edit,download,share,delete'],
            'expires_at' => ['nullable', 'date', 'after:now'],
        ]);

        $documentPermission->update($data);

        return response()->json(['message' => 'Permission updated.', 'permission' => $documentPermission->fresh('user')]);
    }

    public function revoke(Request $request, DocumentPermission $documentPermission): JsonResponse
    {
        $this->authorize('share', $documentPermission->document);
        $documentPermission->delete();

        return response()->json(['message' => 'Access revoked.']);
    }
}

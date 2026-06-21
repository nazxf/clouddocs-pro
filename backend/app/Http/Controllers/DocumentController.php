<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDocumentRequest;
use App\Http\Requests\UpdateDocumentRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use App\Services\ActivityLogService;
use App\Services\DocumentService;
use App\Services\PermissionService;
use App\Services\StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function __construct(
        private DocumentService $documents,
        private StorageService $storage,
        private PermissionService $permissions,
        private ActivityLogService $activity,
    ) {}

    /** Paginated, searchable, filterable, sortable list scoped to the org + visible to the user. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Document::query()
            // Eager-load this user's permission rows so DocumentResource::abilitiesFor()
            // doesn't lazy-load permissions once per row (N+1).
            ->with(['owner', 'folder', 'permissions' => fn ($q) => $q->where('user_id', $user->id)])
            ->forOrganization($user->organization_id)
            ->where('is_deleted', $request->boolean('trashed'))
            ->select('documents.*')
            ->selectSub(
                DB::table('document_favorites')
                    ->selectRaw('1')
                    ->whereColumn('document_favorites.document_id', 'documents.id')
                    ->where('document_favorites.user_id', $user->id)
                    ->limit(1),
                'is_favorite'
            );

        // Non-admins only see documents they own, that are org-visible, or explicitly shared.
        if (! $user->isAdmin()) {
            $query->where(function ($q) use ($user) {
                $q->where('owner_id', $user->id)
                    ->orWhere('visibility', 'organization')
                    ->orWhereHas('permissions', fn ($p) => $p->where('user_id', $user->id));
            });
        }

        if ($search = $request->string('search')->trim()->value()) {
            $query->where(fn ($q) => $q->where('title', 'like', "%{$search}%")
                ->orWhere('file_name', 'like', "%{$search}%"));
        }

        if ($type = $request->string('type')->value()) {
            $query->where('file_type', $type);
        }

        if ($request->filled('folder_id')) {
            $query->where('folder_id', $request->integer('folder_id'));
        }

        if ($request->boolean('favorites')) {
            $query->whereHas('favorites', fn ($q) => $q->where('user_id', $user->id));
        }

        $sort = $request->string('sort')->value() ?: 'created_at';
        $dir = $request->string('direction')->value() === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['title', 'file_size', 'created_at', 'updated_at', 'file_type'];
        $query->orderBy(in_array($sort, $allowedSorts) ? $sort : 'created_at', $dir);

        $documents = $query->paginate(min($request->integer('per_page', 15), 100));

        return DocumentResource::collection($documents)->response();
    }

    public function store(StoreDocumentRequest $request): JsonResponse
    {
        $document = $this->documents->create($request->user(), $request->file('file'), $request->validated());

        return (new DocumentResource($document->load(['owner', 'folder'])))
            ->response()->setStatusCode(201);
    }

    public function show(Request $request, Document $document): DocumentResource
    {
        $this->authorize('view', $document);

        $document->load(['owner', 'folder', 'permissions.user', 'versions.uploader', 'comments.user']);
        $document->is_favorite = $document->favorites()->where('user_id', $request->user()->id)->exists();

        return new DocumentResource($document);
    }

    public function update(UpdateDocumentRequest $request, Document $document): DocumentResource
    {
        $this->authorize('update', $document);

        $original = $document->only(['title', 'folder_id']);
        $document->update($request->validated());

        if ($request->has('title') && $original['title'] !== $document->title) {
            $this->activity->log($request->user(), 'document_renamed', $document->id, null, [
                'from' => $original['title'], 'to' => $document->title,
            ]);
        }
        if ($request->has('folder_id') && $original['folder_id'] !== $document->folder_id) {
            $this->activity->log($request->user(), 'document_moved', $document->id, $document->folder_id);
        }

        return new DocumentResource($document->fresh(['owner', 'folder']));
    }

    public function destroy(Request $request, Document $document): JsonResponse
    {
        $this->authorize('delete', $document);
        $this->documents->softDelete($request->user(), $document);

        return response()->json(['message' => 'Document moved to trash.']);
    }

    public function restore(Request $request, Document $document): JsonResponse
    {
        $this->authorize('restore', $document);
        $this->documents->restore($request->user(), $document);

        return response()->json(['message' => 'Document restored.']);
    }

    public function forceDelete(Request $request, Document $document): JsonResponse
    {
        $this->authorize('forceDelete', $document);
        $this->documents->forceDelete($request->user(), $document);

        return response()->json(['message' => 'Document permanently deleted.']);
    }

    /** Stream the current file as a download (auth + policy enforced). */
    public function download(Request $request, Document $document): StreamedResponse
    {
        $this->authorize('download', $document);

        abort_unless($this->storage->exists($document->file_path), 404, 'File not found.');

        $this->activity->log($request->user(), 'document_downloaded', $document->id, null, [
            'title' => $document->title,
        ]);

        return Storage::disk($this->storage->disk())->download($document->file_path, $document->file_name);
    }

    /** Inline stream for in-browser preview (PDF/image/text). */
    public function preview(Request $request, Document $document): StreamedResponse
    {
        $this->authorize('view', $document);

        abort_unless($this->storage->exists($document->file_path), 404, 'File not found.');

        return Storage::disk($this->storage->disk())->response(
            $document->file_path,
            $document->file_name,
            ['Content-Type' => $document->mime_type, 'Content-Disposition' => 'inline']
        );
    }
}

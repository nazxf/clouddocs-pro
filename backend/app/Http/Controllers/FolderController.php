<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFolderRequest;
use App\Http\Resources\FolderResource;
use App\Models\Folder;
use App\Services\FolderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FolderController extends Controller
{
    public function __construct(private FolderService $folders) {}

    public function index(Request $request): JsonResponse
    {
        $folders = Folder::withCount('documents')
            ->with('owner')
            ->where('organization_id', $request->user()->organization_id)
            ->where('is_deleted', false)
            ->orderBy('name')
            ->get();

        return FolderResource::collection($folders)->response();
    }

    public function store(StoreFolderRequest $request): JsonResponse
    {
        $folder = $this->folders->create($request->user(), $request->validated());

        return (new FolderResource($folder->load('owner')))->response()->setStatusCode(201);
    }

    public function show(Request $request, Folder $folder): FolderResource
    {
        $this->authorize('view', $folder);
        return new FolderResource($folder->load(['owner', 'children']));
    }

    public function update(Request $request, Folder $folder): FolderResource
    {
        $this->authorize('update', $folder);
        $data = $request->validate(['name' => ['required', 'string', 'max:255']]);
        $this->folders->rename($request->user(), $folder, $data['name']);

        return new FolderResource($folder->fresh('owner'));
    }

    public function destroy(Request $request, Folder $folder): JsonResponse
    {
        $this->authorize('delete', $folder);
        $this->folders->delete($request->user(), $folder);

        return response()->json(['message' => 'Folder deleted.']);
    }

    public function restore(Request $request, Folder $folder): JsonResponse
    {
        $this->authorize('delete', $folder);
        $folder->update(['is_deleted' => false, 'deleted_at' => null]);

        return response()->json(['message' => 'Folder restored.']);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\DocumentVersion;
use App\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VersionController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function index(Request $request, Document $document): JsonResponse
    {
        $this->authorize('view', $document);

        $versions = $document->versions()->with('uploader')->get()->map(fn ($v) => [
            'id'             => $v->id,
            'version_number' => $v->version_number,
            'file_name'      => $v->file_name,
            'file_size'      => (int) $v->file_size,
            'notes'          => $v->notes,
            'uploaded_by'    => $v->uploader ? ['id' => $v->uploader->id, 'name' => $v->uploader->name] : null,
            'is_current'     => $v->version_number === $document->current_version,
            'created_at'     => $v->created_at?->toIso8601String(),
        ]);

        return response()->json(['data' => $versions]);
    }

    public function store(Request $request, Document $document): JsonResponse
    {
        $this->authorize('version', $document);

        $maxKb = (int) $request->user()->organization->setting('max_file_size_kb');
        $request->validate([
            'file'  => ['required', 'file', "max:{$maxKb}", 'mimes:' . implode(',', config('clouddocs.allowed_extensions'))],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $version = $this->documents->addVersion($request->user(), $document, $request->file('file'), $request->input('notes'));

        return response()->json(['message' => 'New version uploaded.', 'version' => $version], 201);
    }

    public function restore(Request $request, Document $document, DocumentVersion $version): JsonResponse
    {
        $this->authorize('version', $document);
        abort_unless($version->document_id === $document->id, 404);

        $this->documents->restoreVersion($request->user(), $document, $version);

        return response()->json(['message' => "Restored to version {$version->version_number}."]);
    }
}

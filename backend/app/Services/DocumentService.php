<?php

namespace App\Services;

use App\Models\Document;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class DocumentService
{
    public function __construct(
        private StorageService $storage,
        private ActivityLogService $activity,
    ) {}

    /**
     * Create a document from an uploaded file (+ initial version row).
     */
    public function create(User $user, UploadedFile $file, array $data): Document
    {
        return DB::transaction(function () use ($user, $file, $data) {
            $document = Document::create([
                'organization_id' => $user->organization_id,
                'folder_id'       => $data['folder_id'] ?? null,
                'owner_id'        => $user->id,
                'title'           => $data['title'] ?? pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                'file_name'       => $file->getClientOriginalName(),
                'file_path'       => '', // set after we know the id
                'file_type'       => strtolower($file->getClientOriginalExtension()),
                'mime_type'       => $file->getMimeType(),
                'file_size'       => $file->getSize(),
                'description'     => $data['description'] ?? null,
                'tags'            => $data['tags'] ?? [],
                'visibility'      => $data['visibility'] ?? 'private',
                'status'          => 'active',
                'current_version' => 1,
            ]);

            $path = $this->storage->storeDocument($file, $user->organization_id, $document->id);
            $document->update(['file_path' => $path]);

            DocumentVersion::create([
                'document_id'    => $document->id,
                'version_number' => 1,
                'file_name'      => $file->getClientOriginalName(),
                'file_path'      => $path,
                'file_size'      => $file->getSize(),
                'mime_type'      => $file->getMimeType(),
                'uploaded_by'    => $user->id,
                'notes'          => 'Initial upload',
            ]);

            $this->activity->log($user, 'document_uploaded', $document->id, $document->folder_id, [
                'title' => $document->title,
            ]);

            return $document->fresh(['owner', 'folder']);
        });
    }

    /** Upload a new version and make it current. */
    public function addVersion(User $user, Document $document, UploadedFile $file, ?string $notes = null): DocumentVersion
    {
        return DB::transaction(function () use ($user, $document, $file, $notes) {
            $next = $document->current_version + 1;
            $path = $this->storage->storeVersion($file, $document->organization_id, $document->id, $next);

            $version = DocumentVersion::create([
                'document_id'    => $document->id,
                'version_number' => $next,
                'file_name'      => $file->getClientOriginalName(),
                'file_path'      => $path,
                'file_size'      => $file->getSize(),
                'mime_type'      => $file->getMimeType(),
                'uploaded_by'    => $user->id,
                'notes'          => $notes,
            ]);

            $document->update([
                'current_version' => $next,
                'file_name'       => $file->getClientOriginalName(),
                'file_path'       => $path,
                'file_type'       => strtolower($file->getClientOriginalExtension()),
                'mime_type'       => $file->getMimeType(),
                'file_size'       => $file->getSize(),
            ]);

            $this->activity->log($user, 'version_uploaded', $document->id, null, ['version' => $next]);

            return $version;
        });
    }

    /** Point the document back at a previous version's file. */
    public function restoreVersion(User $user, Document $document, DocumentVersion $version): Document
    {
        $document->update([
            'file_name'       => $version->file_name,
            'file_path'       => $version->file_path,
            'mime_type'       => $version->mime_type,
            'file_size'       => $version->file_size,
            'file_type'       => strtolower(pathinfo($version->file_name, PATHINFO_EXTENSION)),
            'current_version' => $version->version_number,
        ]);

        $this->activity->log($user, 'version_restored', $document->id, null, [
            'version' => $version->version_number,
        ]);

        return $document->fresh();
    }

    public function softDelete(User $user, Document $document): void
    {
        $document->update(['is_deleted' => true, 'deleted_at' => now()]);
        $this->activity->log($user, 'document_deleted', $document->id, null, ['title' => $document->title]);
    }

    public function restore(User $user, Document $document): void
    {
        $document->update(['is_deleted' => false, 'deleted_at' => null]);
        $this->activity->log($user, 'document_restored', $document->id, null, ['title' => $document->title]);
    }

    /** Hard delete: remove all files (current + versions) then the row. */
    public function forceDelete(User $user, Document $document): void
    {
        foreach ($document->versions as $version) {
            $this->storage->delete($version->file_path);
        }
        $this->storage->delete($document->file_path);

        $this->activity->log($user, 'document_permanently_deleted', null, null, [
            'title' => $document->title,
            'document_id' => $document->id,
        ]);

        $document->delete();
    }
}

<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Wraps the private "documents" disk. All paths are namespaced by organization
 * so one org can never read another's files. Filenames are randomised to prevent
 * path traversal and collisions; the original name is kept in the DB only.
 */
class StorageService
{
    public function disk(): string
    {
        return config('clouddocs.disk', 'documents');
    }

    /** organizations/{org}/documents/{doc}/{random}.{ext} */
    public function storeDocument(UploadedFile $file, int $orgId, int $documentId): string
    {
        $dir = "organizations/{$orgId}/documents/{$documentId}";
        return $this->put($file, $dir);
    }

    /** organizations/{org}/documents/{doc}/versions/v{n}/{random}.{ext} */
    public function storeVersion(UploadedFile $file, int $orgId, int $documentId, int $versionNumber): string
    {
        $dir = "organizations/{$orgId}/documents/{$documentId}/versions/v{$versionNumber}";
        return $this->put($file, $dir);
    }

    private function put(UploadedFile $file, string $dir): string
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: $file->extension());
        $name = Str::uuid()->toString() . ($ext ? ".{$ext}" : '');
        return $file->storeAs($dir, $name, $this->disk());
    }

    public function delete(string $path): void
    {
        Storage::disk($this->disk())->delete($path);
    }

    public function exists(string $path): bool
    {
        return Storage::disk($this->disk())->exists($path);
    }

    /** Absolute path for streaming a download response (local disk). */
    public function fullPath(string $path): string
    {
        return Storage::disk($this->disk())->path($path);
    }

    /**
     * Temporary signed URL. S3-compatible disks return a real signed URL;
     * the local disk falls back to a Laravel signed route handled by the controller.
     */
    public function temporaryUrl(string $path, int $minutes = 5): ?string
    {
        $disk = Storage::disk($this->disk());
        try {
            return $disk->temporaryUrl($path, now()->addMinutes($minutes));
        } catch (\Throwable) {
            return null; // local disk: controller issues a signed route instead
        }
    }
}

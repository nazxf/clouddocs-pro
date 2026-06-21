<?php

namespace App\Services;

use App\Models\Folder;
use App\Models\User;

class FolderService
{
    public function __construct(private ActivityLogService $activity) {}

    public function create(User $user, array $data): Folder
    {
        $parent = isset($data['parent_id'])
            ? Folder::where('organization_id', $user->organization_id)->find($data['parent_id'])
            : null;

        $folder = Folder::create([
            'organization_id' => $user->organization_id,
            'name'            => $data['name'],
            'parent_id'       => $parent?->id,
            'owner_id'        => $user->id,
            'path'            => $parent ? trim($parent->path . '/' . $data['name'], '/') : $data['name'],
        ]);

        $this->activity->log($user, 'folder_created', null, $folder->id, ['name' => $folder->name]);

        return $folder;
    }

    public function rename(User $user, Folder $folder, string $name): Folder
    {
        $folder->update(['name' => $name]);
        $this->activity->log($user, 'folder_renamed', null, $folder->id, ['name' => $name]);
        return $folder;
    }

    public function delete(User $user, Folder $folder): void
    {
        $folder->update(['is_deleted' => true, 'deleted_at' => now()]);
        $this->activity->log($user, 'folder_deleted', null, $folder->id, ['name' => $folder->name]);
    }
}

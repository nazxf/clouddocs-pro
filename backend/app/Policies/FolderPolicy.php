<?php

namespace App\Policies;

use App\Models\Folder;
use App\Models\User;

class FolderPolicy
{
    private function sameOrg(User $user, Folder $folder): bool
    {
        return $user->organization_id === $folder->organization_id;
    }

    public function view(User $user, Folder $folder): bool
    {
        return $this->sameOrg($user, $folder);
    }

    public function update(User $user, Folder $folder): bool
    {
        return $this->sameOrg($user, $folder)
            && ($user->isManager() || $folder->owner_id === $user->id);
    }

    public function delete(User $user, Folder $folder): bool
    {
        return $this->sameOrg($user, $folder)
            && ($user->isAdmin() || $folder->owner_id === $user->id);
    }
}

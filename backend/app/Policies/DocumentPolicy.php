<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;
use App\Services\PermissionService;

class DocumentPolicy
{
    public function __construct(private PermissionService $permissions) {}

    public function view(User $user, Document $document): bool
    {
        return $this->permissions->can($user, $document, 'view');
    }

    public function download(User $user, Document $document): bool
    {
        return $this->permissions->can($user, $document, 'download');
    }

    public function update(User $user, Document $document): bool
    {
        return $this->permissions->can($user, $document, 'edit');
    }

    public function comment(User $user, Document $document): bool
    {
        return $this->permissions->can($user, $document, 'comment');
    }

    public function share(User $user, Document $document): bool
    {
        return $this->permissions->canShare($user, $document);
    }

    public function version(User $user, Document $document): bool
    {
        // Viewers can never upload versions (PermissionService caps them out).
        return $this->permissions->can($user, $document, 'version');
    }

    public function delete(User $user, Document $document): bool
    {
        return $this->permissions->canDelete($user, $document);
    }

    public function restore(User $user, Document $document): bool
    {
        return $this->permissions->canDelete($user, $document);
    }

    public function forceDelete(User $user, Document $document): bool
    {
        // Only org admins/super admins or the owner may permanently destroy — never across orgs.
        return $user->organization_id === $document->organization_id
            && ($user->isAdmin() || $document->owner_id === $user->id);
    }
}

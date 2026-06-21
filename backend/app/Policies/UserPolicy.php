<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /** Only admins manage users, and only within their own organization. */
    public function manage(User $actor, User $target): bool
    {
        return $actor->isAdmin()
            && $actor->organization_id === $target->organization_id
            && $actor->id !== $target->id; // can't disable/delete yourself
    }

    public function viewAny(User $actor): bool
    {
        return $actor->isAdmin();
    }
}

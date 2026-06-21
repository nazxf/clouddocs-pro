<?php

namespace App\Services;

use App\Models\Document;
use App\Models\User;

/**
 * Central authority for "what can this user do with this document".
 * Every controller/policy routes through here so the rules live in ONE place.
 *
 * Abilities: view, download, comment, edit, share, version, delete, owner
 */
class PermissionService
{
    public const ABILITIES = ['view', 'download', 'comment', 'edit', 'share', 'version', 'delete'];

    /** Abilities granted by an explicit document_permissions row. */
    private const GRANT_MAP = [
        'owner'    => ['view', 'download', 'comment', 'edit', 'share', 'version', 'delete'],
        'edit'     => ['view', 'download', 'comment', 'edit', 'version'],
        'comment'  => ['view', 'download', 'comment'],
        'download' => ['view', 'download'],
        'view'     => ['view'],
        'share'    => ['view', 'share'],
        'delete'   => ['view', 'delete'],
    ];

    /** Viewers are hard-capped to these no matter what else is granted. */
    private const VIEWER_CAP = ['view', 'download', 'comment'];

    /**
     * @return string[] list of abilities the user has on the document
     */
    public function abilitiesFor(User $user, Document $document): array
    {
        // Cross-organization access is never allowed.
        if ($user->organization_id !== $document->organization_id) {
            return [];
        }

        // Super admin & admin: full control over org documents.
        if ($user->isAdmin()) {
            return self::ABILITIES;
        }

        // Owner: full control over their own document.
        if ($document->owner_id === $user->id) {
            return self::ABILITIES;
        }

        $abilities = [];

        // Manager: broad team access, may share, but only owner/admin may delete.
        if ($user->isManager()) {
            $abilities = ['view', 'download', 'comment', 'edit', 'share', 'version'];
        }

        // Organization-visible documents grant baseline read to everyone in the org.
        if ($document->visibility === 'organization') {
            $abilities = array_merge($abilities, ['view', 'download']);
        }

        // Explicit per-user grants (skip expired ones).
        foreach ($document->permissions as $perm) {
            if ($perm->user_id !== $user->id) {
                continue;
            }
            if ($perm->expires_at && $perm->expires_at->isPast()) {
                continue;
            }
            $abilities = array_merge($abilities, self::GRANT_MAP[$perm->permission] ?? []);
        }

        $abilities = array_values(array_unique($abilities));

        // Viewer role can never exceed the cap, even with stronger grants.
        if ($user->isViewer()) {
            $abilities = array_values(array_intersect($abilities, self::VIEWER_CAP));
        }

        return $abilities;
    }

    public function can(User $user, Document $document, string $ability): bool
    {
        return in_array($ability, $this->abilitiesFor($user, $document), true);
    }

    /** Who may share: owner, manager, admin, super admin. */
    public function canShare(User $user, Document $document): bool
    {
        return $this->can($user, $document, 'share');
    }

    /** Who may delete: owner, admin, or an explicit delete grant — but the viewer cap still applies. */
    public function canDelete(User $user, Document $document): bool
    {
        // Route through abilitiesFor so the org check AND VIEWER_CAP are enforced in one place.
        return $this->can($user, $document, 'delete');
    }
}

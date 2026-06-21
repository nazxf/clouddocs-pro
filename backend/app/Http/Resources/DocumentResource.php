<?php

namespace App\Http\Resources;

use App\Services\PermissionService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $abilities = $user
            ? app(PermissionService::class)->abilitiesFor($user, $this->resource)
            : [];

        return [
            'id'              => $this->id,
            'title'           => $this->title,
            'file_name'       => $this->file_name,
            'file_type'       => $this->file_type,
            'mime_type'       => $this->mime_type,
            'file_size'       => (int) $this->file_size,
            'description'     => $this->description,
            'tags'            => $this->tags ?? [],
            'status'          => $this->status,
            'visibility'      => $this->visibility,
            'current_version' => $this->current_version,
            'is_deleted'      => (bool) $this->is_deleted,
            'deleted_at'      => $this->deleted_at?->toIso8601String(),
            'folder_id'       => $this->folder_id,
            'folder'          => $this->whenLoaded('folder', fn () => $this->folder ? [
                'id'   => $this->folder->id,
                'name' => $this->folder->name,
            ] : null),
            'owner'           => $this->whenLoaded('owner', fn () => [
                'id'         => $this->owner->id,
                'name'       => $this->owner->name,
                'email'      => $this->owner->email,
                'avatar_url' => $this->owner->avatar_url,
            ]),
            'is_favorite'     => $this->when(isset($this->is_favorite), fn () => (bool) $this->is_favorite),
            'abilities'       => $abilities,
            'permissions'     => $this->whenLoaded('permissions', fn () => $this->permissions->map(fn ($p) => [
                'id'          => $p->id,
                'document_id' => $p->document_id,
                'user_id'     => $p->user_id,
                'permission'  => $p->permission,
                'expires_at'  => $p->expires_at?->toIso8601String(),
                'user'        => $p->relationLoaded('user') && $p->user ? [
                    'id'         => $p->user->id,
                    'name'       => $p->user->name,
                    'email'      => $p->user->email,
                    'avatar_url' => $p->user->avatar_url,
                ] : null,
            ])),
            'versions'        => $this->whenLoaded('versions', fn () => $this->versions->map(fn ($v) => [
                'id'             => $v->id,
                'version_number' => $v->version_number,
                'file_name'      => $v->file_name,
                'file_size'      => (int) $v->file_size,
                'notes'          => $v->notes,
                'uploaded_by'    => $v->relationLoaded('uploader') && $v->uploader ? [
                    'id'   => $v->uploader->id,
                    'name' => $v->uploader->name,
                ] : null,
                'is_current'     => $v->version_number === $this->current_version,
                'created_at'     => $v->created_at?->toIso8601String(),
            ])),
            'comments'        => $this->whenLoaded('comments', fn () => $this->comments->map(fn ($c) => [
                'id'         => $c->id,
                'content'    => $c->content,
                'user'       => $c->relationLoaded('user') && $c->user ? [
                    'id'         => $c->user->id,
                    'name'       => $c->user->name,
                    'email'      => $c->user->email,
                    'avatar_url' => $c->user->avatar_url,
                ] : null,
                'created_at' => $c->created_at?->toIso8601String(),
            ])),
            'created_at'      => $this->created_at?->toIso8601String(),
            'updated_at'      => $this->updated_at?->toIso8601String(),
        ];
    }
}

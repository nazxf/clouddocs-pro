<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FolderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'parent_id'      => $this->parent_id,
            'path'           => $this->path,
            'owner'          => $this->whenLoaded('owner', fn () => [
                'id'   => $this->owner->id,
                'name' => $this->owner->name,
            ]),
            'children'       => FolderResource::collection($this->whenLoaded('children')),
            'documents_count' => $this->when(isset($this->documents_count), fn () => (int) $this->documents_count),
            'created_at'     => $this->created_at?->toIso8601String(),
        ];
    }
}

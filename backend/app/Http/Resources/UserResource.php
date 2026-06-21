<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'organization_id' => $this->organization_id,
            'name'            => $this->name,
            'email'           => $this->email,
            'avatar_url'      => $this->avatar_url,
            'role'            => $this->role,
            'status'          => $this->status,
            'organization'    => $this->whenLoaded('organization', fn () => [
                'id'   => $this->organization->id,
                'name' => $this->organization->name,
                'slug' => $this->organization->slug,
            ]),
            'created_at'      => $this->created_at?->toIso8601String(),
        ];
    }
}

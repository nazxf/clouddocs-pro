<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'action'      => $this->action,
            'metadata'    => $this->metadata,
            'ip_address'  => $this->ip_address,
            'user_agent'  => $this->user_agent,
            'user'        => $this->whenLoaded('user', fn () => $this->user ? [
                'id'         => $this->user->id,
                'name'       => $this->user->name,
                'email'      => $this->user->email,
                'avatar_url' => $this->user->avatar_url,
            ] : null),
            'document'    => $this->whenLoaded('document', fn () => $this->document ? [
                'id'    => $this->document->id,
                'title' => $this->document->title,
            ] : null),
            'created_at'  => $this->created_at?->toIso8601String(),
        ];
    }
}

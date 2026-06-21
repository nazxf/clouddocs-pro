<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id', 'folder_id', 'owner_id', 'title', 'file_name', 'file_path',
        'file_type', 'mime_type', 'file_size', 'description', 'tags', 'status',
        'visibility', 'current_version', 'is_deleted', 'deleted_at',
    ];

    protected $casts = [
        'tags' => 'array',
        'file_size' => 'integer',
        'current_version' => 'integer',
        'is_deleted' => 'boolean',
        'deleted_at' => 'datetime',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(Folder::class);
    }

    public function permissions(): HasMany
    {
        return $this->hasMany(DocumentPermission::class);
    }

    public function versions(): HasMany
    {
        return $this->hasMany(DocumentVersion::class)->orderByDesc('version_number');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(DocumentComment::class)->latest();
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(DocumentFavorite::class);
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_deleted', false);
    }

    public function scopeForOrganization(Builder $q, int $orgId): Builder
    {
        return $q->where('organization_id', $orgId);
    }
}

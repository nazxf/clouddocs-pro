<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organization extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'logo_url', 'storage_limit', 'settings'];

    protected $casts = [
        'settings' => 'array',
        'storage_limit' => 'integer',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }

    public function folders(): HasMany
    {
        return $this->hasMany(Folder::class);
    }

    /** Bytes currently used by non-deleted documents. */
    public function storageUsed(): int
    {
        return (int) $this->documents()->where('is_deleted', false)->sum('file_size');
    }

    /**
     * Read an effective org setting, falling back to the clouddocs config default.
     * Admin-configured values live in the `settings` JSON column.
     */
    public function setting(string $key, mixed $default = null): mixed
    {
        $settings = $this->settings ?? [];

        return $settings[$key] ?? config("clouddocs.{$key}", $default);
    }
}

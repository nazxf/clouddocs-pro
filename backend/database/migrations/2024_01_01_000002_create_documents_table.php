<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('folder_id')->nullable()->constrained('folders')->nullOnDelete();
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('file_name');
            $table->string('file_path');
            $table->string('file_type', 20);     // pdf, docx, png ...
            $table->string('mime_type');
            $table->unsignedBigInteger('file_size');
            $table->text('description')->nullable();
            $table->json('tags')->nullable();
            $table->enum('status', ['active', 'processing', 'archived'])->default('active');
            $table->enum('visibility', ['private', 'organization'])->default('private');
            $table->unsignedInteger('current_version')->default(1);
            $table->boolean('is_deleted')->default(false);
            $table->timestamp('deleted_at')->nullable();
            $table->timestamps();

            $table->index('organization_id');
            $table->index('owner_id');
            $table->index('folder_id');
            $table->index('title');
            $table->index('created_at');
            $table->index('is_deleted');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};

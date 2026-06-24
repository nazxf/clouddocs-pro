<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Viewers may not upload.
        return $this->user() && ! $this->user()->isViewer();
    }

    public function rules(): array
    {
        $maxKb = (int) $this->user()->organization->setting('max_file_size_kb');

        return [
            'file'        => [
                'required', 'file', "max:{$maxKb}",
                'mimes:' . implode(',', config('clouddocs.allowed_extensions')),
            ],
            'title'       => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'folder_id'   => ['nullable', 'integer', Rule::exists('folders', 'id')->where('organization_id', $this->user()->organization_id)],
            'visibility'  => ['nullable', Rule::in(['private', 'organization'])],
            'tags'        => ['nullable', 'array', 'max:20'],
            'tags.*'      => ['string', 'max:40'],
        ];
    }

    public function messages(): array
    {
        $maxKb = (int) $this->user()->organization->setting('max_file_size_kb');

        return [
            'file.mimes' => 'Unsupported file type. Allowed: ' . implode(', ', config('clouddocs.allowed_extensions')) . '.',
            'file.max'   => 'File is too large. Maximum size is ' . round($maxKb / 1024) . ' MB.',
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // controller authorizes via DocumentPolicy@update
    }

    public function rules(): array
    {
        return [
            'title'       => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'folder_id'   => ['sometimes', 'nullable', 'integer', Rule::exists('folders', 'id')->where('organization_id', $this->user()->organization_id)],
            'visibility'  => ['sometimes', Rule::in(['private', 'organization'])],
            'tags'        => ['sometimes', 'array', 'max:20'],
            'tags.*'      => ['string', 'max:40'],
        ];
    }
}

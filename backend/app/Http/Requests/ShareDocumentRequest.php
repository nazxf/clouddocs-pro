<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ShareDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // controller authorizes via DocumentPolicy@share
    }

    public function rules(): array
    {
        return [
            'user_id'    => ['required', 'integer', Rule::exists('users', 'id')->where('organization_id', $this->user()->organization_id)],
            'permission' => ['required', Rule::in(['view', 'comment', 'edit', 'download', 'share', 'delete'])],
            'expires_at' => ['nullable', 'date', 'after:now'],
        ];
    }
}

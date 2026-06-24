<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InviteUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:255'],
            // Optional: when omitted, the org's configured default_role is used.
            'role'  => ['nullable', Rule::in(['admin', 'manager', 'staff', 'viewer'])],
        ];
    }
}

<?php

return [
    // Disk used for private document storage. Swap to 's3' via env, code unchanged.
    'disk' => env('FILESYSTEM_DISK', 'documents'),

    // Max upload size in kilobytes (25 MB default).
    'max_file_size_kb' => (int) env('CLOUDDOCS_MAX_FILE_KB', 25600),

    // Allowed extensions + their canonical mime types.
    'allowed_extensions' => [
        'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
        'png', 'jpg', 'jpeg', 'txt', 'csv',
    ],

    'allowed_mimes' => [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/png', 'image/jpeg', 'text/plain', 'text/csv', 'application/csv',
    ],

    // Extensions that the frontend can preview inline.
    'previewable' => ['pdf', 'png', 'jpg', 'jpeg', 'txt', 'csv'],
];

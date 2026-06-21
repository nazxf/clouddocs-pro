# Known Issues & Roadmap — CloudDocs Pro

Status per 2026-06-21. Core app is functional; the items below are **known gaps**, not crashes. Ordered by impact.

---

## 🟠 Functional gaps (affect real usage)

### 1. Pagination not wired on Documents & Users lists
- **Where:** `frontend/src/components/document-list.tsx`, `frontend/src/pages/admin/UsersPage.tsx`
- **Symptom:** The API returns paginated data (`meta.last_page`, default 15 docs / 20 users per page), but the UI never reads `meta` or renders page controls. Organizations with **more than one page** of documents or users can only ever see the first page — the rest are unreachable.
- **Fix:** Add page state + Previous/Next controls (the `ActivityPage` already does this; reuse that pattern), wire `per_page`/`page` into the query filters.

### 2. Admin settings are stored but not enforced
- **Where:** `backend/app/Http/Controllers/AdminSettingsController.php` vs `StoreDocumentRequest` / `VersionController`
- **Symptom:** Admin can change `max_file_size_kb`, `default_role`, `sharing_policy`, `security_policy` via `PUT /admin/settings` — values are saved and echoed back, but enforcement reads the static `config('clouddocs.*')`. So these controls **do nothing**. A lowered upload limit or restricted policy is silently ignored.
- **Fix:** Read effective limits from the organization's saved settings (fall back to config defaults) in the upload/version form requests, and use `default_role` when inviting users.

---

## 🟡 Feature completeness

### 3. Upload form does not capture description / tags
- **Where:** `frontend/src/pages/UploadPage.tsx`
- **Symptom:** Backend (`StoreDocumentRequest`) and the schema accept `description` and `tags`, but the upload UI never sends them. New documents always have empty description/tags, so those cards never render on the detail page.
- **Fix:** Add optional description textarea + tags input to the upload form.

### 4. Version upload has no "notes" input
- **Where:** `frontend/src/pages/DocumentDetailPage.tsx`
- **Symptom:** `VersionController@store` accepts an optional `notes` field; the UI never provides it, so per-version notes are always empty.
- **Fix:** Add an optional notes field to the "Upload new version" flow.

### 5. Forgot-password is a stub
- **Where:** `frontend/src/pages/ForgotPasswordPage.tsx`
- **Symptom:** No `POST /forgot-password` route exists; the frontend swallows the error and always shows "Check your inbox". No reset email is ever sent (intentional placeholder, but misleading).
- **Fix:** Implement Laravel password broker + mail, or clearly label the screen as not-yet-available.

---

## 🔵 Production hardening (before going public on the internet)

Not bugs in the demo/LAN context, but required before a real public deployment:

- `APP_DEBUG=false`, `APP_ENV=production`, strong `APP_KEY` and DB password
- **Rate limiting** (`throttle:`) on `login` and write-heavy API routes (currently none)
- Restrict CORS `allowed_origins` from `*` to the real frontend origin
- Serve over **HTTPS**; configure `SANCTUM_STATEFUL_DOMAINS` / `FRONTEND_URL`
- Configure SMTP (invites & password reset email won't send otherwise)
- Add a real **test suite** (only example tests exist today)

---

## ✅ Already fixed (code review, 2026-06-21)

For reference — these were found and resolved:

- Viewer could delete documents (viewer-cap bypass in `PermissionService::canDelete`)
- Cross-org IDOR in `DocumentPolicy::forceDelete` (no organization check)
- Duplicate share rows (`updateOrCreate` matched on `permission`; revoke left stale grants)
- Document detail page didn't refresh after comment/version/favorite (query-key type mismatch)
- `restoreVersion` left `current_version`/`file_type` stale (wrong "Current" badge)
- Activity feed showed wrong icons (action-string mismatch)
- Dashboard `NaN%` storage bar (divide-by-zero)
- Download could be cancelled (synchronous `revokeObjectURL`)
- N+1 on document list (`permissions` not eager-loaded)

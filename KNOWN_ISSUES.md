# Known Issues & Roadmap — CloudDocs Pro

Status per 2026-06-24. Core app is functional. The functional gaps and feature-completeness items below have been **resolved** (see ✅ section); only production-hardening items remain.

---

## 🔵 Production hardening (before going public on the internet)

Not bugs in the demo/LAN context, but required before a real public deployment:

- `APP_DEBUG=false`, `APP_ENV=production`, strong `APP_KEY` and DB password
- ~~Rate limiting on auth routes~~ ✅ `throttle:6,1` on register/login/forgot/reset (api group still throttles everything at 60/min)
- ~~Restrict CORS `allowed_origins` from `*`~~ ✅ now env-driven (`CORS_ALLOWED_ORIGINS` → `FRONTEND_URL` → local dev)
- Serve over **HTTPS**; configure `SANCTUM_STATEFUL_DOMAINS` / `FRONTEND_URL`
- Configure SMTP (invites & password reset email won't send otherwise)
- Add a real **test suite** (only example tests exist today)

---

## ✅ Fixed (2026-06-24)

Functional gaps and feature-completeness items from the prior report, now resolved:

- **Pagination wired** on Documents (`document-list.tsx`) and Users (`admin/UsersPage.tsx`) — shared `Pagination` component in `components/shared.tsx`, page resets on filter change, reads API `meta`.
- **Admin settings enforced** — `Organization::setting()` reads org-saved values with config fallback; `StoreDocumentRequest` + `VersionController` use the org's `max_file_size_kb`; user invites fall back to the org `default_role` when none is supplied.
- **Upload captures description + tags** — optional textarea + comma-separated tags input in `UploadPage.tsx`, sent as `description` and `tags[]`.
- **Version notes** — optional notes field in the "Upload new version" flow on `DocumentDetailPage.tsx`; notes shown per version.
- **Forgot-password is real** — `POST /forgot-password` + `POST /reset-password` via Laravel's password broker; reset email points at the SPA (`/reset-password?token&email`) via `ResetPassword::createUrlUsing`. `MAIL_MAILER=log` captures the link locally until SMTP is configured. New `ResetPasswordPage.tsx` completes the flow. Verified end-to-end.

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

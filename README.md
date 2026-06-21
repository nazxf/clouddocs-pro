# CloudDocs Pro

A production-grade, Google Drive–style cloud document management system for organizations.
Multi-tenant, role-based, with sharing, versioning, comments, trash, activity logging, and
admin analytics.

- **Frontend** — React 19 + Vite + TypeScript + Tailwind + TanStack Query/Table + React Hook Form + Zod
- **Backend** — Laravel 10 + Sanctum + MySQL (private disk storage, policies, form requests, API resources, services)

---

## Architecture

```
drive/
├── backend/    Laravel 10 REST API (Sanctum bearer-token auth)
└── frontend/   React SPA (Vite dev server / static build)
```

- **Auth**: Sanctum personal access tokens. Frontend stores the token in `localStorage` and sends it as `Authorization: Bearer <token>`.
- **Multi-tenancy**: every record is scoped to an `organization_id`. All queries and policies enforce org isolation.
- **Roles** (5): `super_admin`, `admin`, `manager`, `staff`, `viewer`.
- **Document permissions** (7): `owner`, `view`, `comment`, `edit`, `download`, `share`, `delete` — enforced server-side by `PermissionService` and policies. The frontend mirrors `document.abilities[]` for UX only; the backend is the real gate.
- **Storage**: private local disk, namespaced `organizations/{org_id}/documents/{document_id}/{filename}`. Files are never publicly accessible — downloads/previews stream through authenticated API routes.

---

## Prerequisites

| Tool  | Version (tested) |
|-------|------------------|
| PHP   | 8.1+             |
| Composer | 2.x           |
| MySQL | 8.x              |
| Node  | 20+ (tested 24)  |

---

## Backend setup (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Edit `.env` for your database:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=clouddocs
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173
```

Migrate, seed demo data, link storage, and serve:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve            # http://127.0.0.1:8000
```

### Demo credentials (seeded)

All passwords are `password`.

| Role        | Email                     |
|-------------|---------------------------|
| Super admin | superadmin@clouddocs.test |
| Admin       | admin@clouddocs.test      |
| Manager     | manager@clouddocs.test    |
| Staff       | staff@clouddocs.test      |
| Viewer      | viewer@clouddocs.test     |

---

## Frontend setup (`frontend/`)

```bash
cd frontend
npm install
```

Create `.env` (or `.env.local`):

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

Run:

```bash
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the built bundle
```

> The Vite dev server binds IPv6 (`http://localhost:5173`). Use `localhost`, not `127.0.0.1`, in the browser. To force IPv4, run `npm run dev -- --host 127.0.0.1`.

---

## API surface (high level)

| Area       | Routes |
|------------|--------|
| Auth       | `POST /register`, `POST /login`, `POST /logout`, `GET /me` |
| Documents  | `GET/POST /documents`, `GET/PUT/DELETE /documents/{id}`, restore/force-delete, favorite, download, preview, versions, comments |
| Sharing    | `GET/POST/DELETE` document permissions, `GET /shared`, `GET /organization/members` |
| Folders    | `GET/POST/PUT/DELETE /folders` |
| Dashboard  | `/dashboard/stats`, `/dashboard/charts`, `/dashboard/recent-documents`, `/dashboard/recent-activity` |
| Activity   | `GET /activity-logs` |
| Admin      | `GET/PUT /admin/settings`, `GET /admin/storage`, `GET /admin/users`, invite/role/disable/remove |

All routes except register/login require `Authorization: Bearer <token>`. Admin routes additionally require an admin role.

---

## Deployment

### Backend (Laravel)

1. Set `APP_ENV=production`, `APP_DEBUG=false`, and a strong `APP_KEY`.
2. `composer install --no-dev --optimize-autoloader`
3. `php artisan migrate --force`
4. `php artisan storage:link`
5. Cache config/routes: `php artisan config:cache && php artisan route:cache`
6. Serve via PHP-FPM behind Nginx/Apache with document root at `backend/public`.
7. Ensure `storage/` and `bootstrap/cache/` are writable; keep `storage/app` **private** (never under the web root).
8. Set `FRONTEND_URL` / `SANCTUM_STATEFUL_DOMAINS` / CORS to your real frontend origin.

### Frontend (static SPA)

1. Set `VITE_API_URL` to the production API URL.
2. `npm ci && npm run build` → deploy `dist/` to any static host/CDN.
3. Configure SPA fallback (rewrite all paths to `index.html`) so client-side routing works.

---

## Security notes

- All permission checks are enforced on the backend (policies + `PermissionService`); the frontend only hides controls for UX.
- No public file access — files live on a private disk and stream through authenticated routes; paths are validated to prevent traversal and cross-org access.
- Uploads are validated for type and size (configurable per organization).
- Sensitive actions are written to the activity log.

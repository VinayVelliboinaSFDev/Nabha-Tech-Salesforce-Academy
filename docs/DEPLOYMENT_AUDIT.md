# V2.4 Deployment Audit — Render Staging Target

**Project:** Nabha Tech – Salesforce Academy (`v2.4.0+`, 3-course catalog)
**Target Platform:** Render (Static Site + Web Service + Managed PostgreSQL)
**Environment:** **STAGING** (no custom domain yet — `*.onrender.com`)
**Status:** Pre-deployment code fixes complete (V2.4) — deployment paused until domain & hosting are purchased.

---

## Status Legend
- **Completed:** Ready for Render staging as-is.
- **Partially Completed:** Works locally, needs targeted staging adjustment.
- **Missing:** Must be added before staging deployment.

## 15-Point Repository Audit

| # | Area | Status | Actual Repository Finding |
|---|---|---|---|
| 1 | **Frontend production build** | Partially Completed | `npm run build --workspace=frontend` (`tsc -b && vite build`) outputs `frontend/dist/`. **Blockers:** hardcoded `http://localhost:4000/api/docs` in `AppShell.tsx:353` and `StatusPage.tsx:34`, plus fallback `http://localhost:4000/api/v1` in `services/health.ts:19`. |
| 2 | **Backend production build** | Completed | `npm run build --workspace=backend` (`nest build`) outputs `backend/dist/main.js`. Start command: `npm run start --workspace=backend` (`node dist/main.js`). |
| 3 | **NestJS port & host binding** | Partially Completed | `backend/src/main.ts:39` calls `await app.listen(env.PORT)` (reads `PORT`, default `4000`). **Recommended fix:** bind explicitly to `'0.0.0.0'` (`app.listen(env.PORT, '0.0.0.0')`) and set `trust proxy` to `1` for Render's reverse proxy. |
| 4 | **Prisma production migrations** | Partially Completed | 7 additive migrations exist under `backend/prisma/migrations/`. Not yet executed against a live Render Postgres instance. Staging start/pre-deploy command should run `npx prisma migrate deploy` (never `migrate dev` or `db push`). |
| 5 | **PostgreSQL connection & SSL** | Partially Completed | `backend/src/config/env.ts` validates `postgresql://` / `postgres://`. Render external connections require TLS (`?sslmode=require`); internal Render URLs work inside the same region. |
| 6 | **Environment variables** | Completed | Zod schema validation at boot in `backend/src/config/env.ts`. `.env.example` committed; real `.env` is ignored by Git (`git ls-files` verified). |
| 7 | **Auth & refresh-token security** | Partially Completed | Argon2id, rotating hashed refresh tokens, HttpOnly cookies, `JwtAuthGuard` + `RolesGuard`. **CRITICAL Render `*.onrender.com` finding:** `onrender.com` is on the Public Suffix List (PSL), so two different `*.onrender.com` services are **cross-site**! `sameSite: 'lax'` in `token.utils.ts:18` will be dropped by browsers unless `/api/v1/*` is proxied via a Render Static Site rewrite rule (recommended) or `AUTH_COOKIE_SAMESITE=none` is added. |
| 8 | **Salesforce OAuth callback** | Partially Completed | PKCE `S256`, hashed single-use `state`, AES-256-GCM encryption, SSRF host validation, least-privilege scopes, remote revocation. For staging, update Connected App / External Client App Callback URL to the staging backend HTTPS URL. |
| 9 | **CORS and HTTPS** | Partially Completed | Render provides automatic HTTPS on `*.onrender.com`. CORS supports comma-separated `CORS_ORIGIN` with `credentials: true`. Security headers added in V2.3 (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`). HSTS/CSP still recommended at edge. |
| 10 | **File uploads & persistent storage** | Completed | No user file upload endpoints or local disk writes exist. All state is persisted in PostgreSQL. No Render Persistent Disk or S3 bucket required. |
| 11 | **Logging and health checks** | Partially Completed | `GET /api/v1/health` checks DB connectivity and returns `200`/`503` with latency & uptime. `app.enableShutdownHooks()` enabled. `AllExceptionsFilter` suppresses stack traces in HTTP responses. Gap: plain stdout logs only (no Sentry/structured JSON yet). |
| 12 | **Docker configuration** | Missing | `docker-compose.yml` exists for local Postgres only. No `backend/Dockerfile` or `.dockerignore`. Render can deploy natively with Node (`build` + `start` commands) OR via `backend/Dockerfile`. |
| 13 | **Automated tests** | Completed | `npm run typecheck`, `npm run lint`, `npm run test` (**10/10 backend suites, 47 tests**; **10/10 frontend suites, 26 tests**), and `npm run build` all pass locally. |
| 14 | **GitHub repository readiness** | Partially Completed | Repo clean & pushed at tag `v2.3.0` (`60c1dbe`), no secrets tracked. **Missing:** `.github/workflows/ci.yml` and optional `render.yaml` Blueprint. |
| 15 | **Backup and recovery strategy** | Missing (live infra) | Runbook documented in `docs/deployment-rollback.md`. Automated backups and a live `pg_restore` drill must be enabled/tested once Render PostgreSQL is provisioned. |

## Exact Build & Start Commands (From Actual Repository)

### Render Static Site (Frontend)
- **Root Directory:** *(repo root — required because npm workspaces live at root)*
- **Build Command:** `npm ci && npm run build --workspace=frontend`
- **Publish Directory:** `frontend/dist`
- **Rewrite Rules (CRITICAL for React Router + Same-Origin Cookies):**
  1. Source: `/api/v1/*` → Destination: `https://<backend-service>.onrender.com/api/v1/*` (Action: **Rewrite**)
  2. Source: `/*` → Destination: `/index.html` (Action: **Rewrite**)

### Render Web Service (Backend)
- **Runtime:** Node (20+ / 22)
- **Root Directory:** *(repo root — npm workspaces)*
- **Build Command:** `npm ci && npm run prisma:generate --workspace=backend && npm run build --workspace=backend`
- **Pre-Deploy Command:** `cd backend && npx prisma migrate deploy`
- **Start Command:** `npm run start --workspace=backend`
- **Health Check Path:** `/api/v1/health`

### Render Managed PostgreSQL
- **Database Version:** PostgreSQL 17 (matches `docker-compose.yml`)
- **Region:** Same region as Web Service (for low-latency internal networking)

# Production Deployment Audit — V2.4

**Project:** Nabha Tech – Salesforce Academy (V1.0–V2.3 completed, tag `v2.3.0`)
**Audit Date:** 2026-12-30
**Role:** Senior DevOps Engineer & Principal Software Architect
**Status:** Audit complete — **NO deployment performed; awaiting approval before fixing blockers.**

---

## Executive Summary

The codebase is architecturally sound as a modular monolith (`frontend/` React 19 + Vite, `backend/` NestJS 11 + Prisma 6, PostgreSQL 17). Local verification is green (`typecheck`, `lint`, **10/10 backend suites / 47 tests**, **10/10 frontend suites / 26 tests**, production builds).

However, **several concrete deployment blockers and production hardening gaps** exist before a reliable cloud launch. None require rewriting working features.

### Severity Legend
- **Blocker (P0):** Must fix before V2.5 deployment.
- **High (P1):** Strongly recommended before V2.6 / beta launch.
- **Medium (P2):** Operational improvement for scale & maintainability.

---

## 14-Point Audit Findings

### 1. Frontend Production Build Readiness — **PASS WITH NOTES (P1)**
- **Current state:** `npm run build --workspace=frontend` succeeds (`vite build` → `frontend/dist/`, 354 ms).
- **Finding 1.1 (P0 — Hardcoded localhost links):**
  - `frontend/src/components/layout/AppShell.tsx:353` links to `http://localhost:4000/api/docs`.
  - `frontend/src/pages/StatusPage.tsx:34` links to `http://localhost:4000/api/docs`.
  - `frontend/src/services/health.ts:19` falls back to `http://localhost:4000/api/v1` when `VITE_API_URL` is unset.
- **Finding 1.2 (P0 — SPA deep-link routing):** No host rewrite config (`vercel.json` / `_redirects` / `netlify.toml` / `nginx.conf`) exists yet. Direct navigation to `/academy/lessons/:slug`, `/integrations/salesforce`, `/interviews`, `/challenges`, `/assistant`, or `/admin` will return `404` on static hosts without `/* → /index.html`.
- **Finding 1.3 (P2 — Bundle size):** `index-*.js` is **1,072 kB** (331 kB gzip) and `SimulationStage3D-*.js` is **988 kB** (262 kB gzip). Lazy-loading heavy routes improves cold load performance.

### 2. NestJS Backend Production Readiness — **NEEDS FIXES (P0/P1)**
- **Current state:** `npm run build --workspace=backend` succeeds (`nest build` → `backend/dist/main.js`). Start script: `node dist/main.js`.
- **Finding 2.1 (P0 — `trust proxy` not configured):** Behind cloud reverse proxies (Railway, Render, Fly.io, Cloudflare, ALB), Express sees the proxy IP instead of the real client IP. This breaks per-user `@Throttle` rate limiting and audit IP logging. Fix: configure `app.getHttpAdapter().getInstance().set('trust proxy', 1)` when running behind a single proxy hop.
- **Finding 2.2 (P1 — Swagger unconditionally public):** `backend/src/main.ts` mounts `/api/docs` in every environment with outdated metadata (`V1.2 Authentication`, `1.2.0`). Gate Swagger behind `ENABLE_SWAGGER=true` (or non-production) and update version metadata.
- **Finding 2.3 (P2 — Stale service version):** `backend/src/modules/health/health.service.ts` hardcodes `version: '1.0.0'`. Read from `package.json` or `APP_VERSION`.

### 3. PostgreSQL Production Configuration — **NEEDS HOSTED DB (P0)**
- **Current state:** Only local Docker `postgres:17-alpine` (`docker-compose.yml`) with dev credentials (`nabha_dev` / `nabha_local_dev_password_change_me`) and exposed port `5432`.
- **Recommendation:** Do **not** self-host Postgres on the Mac or inside an ephemeral app container. Use managed PostgreSQL 16/17 with TLS (`?sslmode=require`), connection pooling, and automated daily backups.

### 4. Prisma Migrations & Database Initialization — **PASS WITH NOTES (P0)**
- **Current state:** **7 additive Prisma migrations** exist in `backend/prisma/migrations/`:
  1. `20261230061224_init_auth`
  2. `20261230062700_academy_engine`
  3. `20261230130500_salesforce_integration`
  4. `20261230131500_interview_prep`
  5. `20261230133800_challenges_analytics`
  6. `20261230134200_admin_cms`
  7. `20261230134800_ai_assistant`
- **Finding 4.1 (P0):** Migrations have **not yet been verified against a live PostgreSQL instance** in this offline sandbox. Must run `npx prisma migrate deploy` and `npx prisma migrate status` against staging DB during V2.5.
- **Finding 4.2 (P1):** Keep `prisma/seed.ts` explicit and idempotent — never run destructive resets automatically on container startup.

### 5. Environment Variables & Secrets Management — **PASS WITH NOTES (P0)**
- **Current state:** `git ls-files` confirms only `.env.example` is tracked (no real `.env` committed). `backend/src/config/env.ts` validates required vars using Zod at boot.
- **Finding 5.1 (P0):** Production secrets (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `SF_TOKEN_ENCRYPTION_KEY`, `SF_CLIENT_SECRET`, `AI_API_KEY`) must be injected via the hosting platform's secret manager — never committed or prefixed with `VITE_`.
- **Finding 5.2 (P1):** In `env.ts`, `FRONTEND_URL` defaults to `http://localhost:5173` and `CORS_ORIGIN` defaults to `http://localhost:5173`. Production startup should explicitly validate/set HTTPS origins.

### 6. Authentication & Session Security — **HIGH FINDING (P0/P1)**
- **Current state:** Argon2id password hashing, JWT access tokens, rotating hashed refresh tokens in PostgreSQL, HttpOnly cookies, server-side `JwtAuthGuard` + `RolesGuard`.
- **Finding 6.1 (P0 — Cross-site `SameSite=Lax` cookie risk):** `backend/src/modules/auth/token.utils.ts` hardcodes `sameSite: 'lax'`, `secure: env.NODE_ENV === 'production'`, `path: '/api/v1/auth'`. If frontend and backend sit on **different registrable domains** (e.g., `*.vercel.app` and `*.railway.app`), browsers will **refuse to send the refresh cookie** on silent `/auth/refresh` requests!
  - **Best fix:** Host under the **same registrable domain** (e.g., `academy.nabhatech.com` + `api.nabhatech.com`) so `SameSite=Lax` works cleanly, **or** proxy `/api/v1` through the frontend origin.

### 7. Salesforce OAuth Configuration (V1.8) — **PASS WITH NOTES (P0 for live org)**
- **Current state:** PKCE `S256`, SHA-256-hashed single-use `state`, AES-256-GCM server-side token encryption, SSRF domain validation, least-privilege scopes, remote revocation, timeouts, and audit logs.
- **Requirement for production:** Update Connected App / External Client App **Callback URL** to `https://api.<your-domain>/api/v1/integrations/salesforce/callback`, set `SF_REDIRECT_URI` to match exactly, and set `FRONTEND_URL=https://academy.<your-domain>`.

### 8. File Uploads & Persistent Storage — **PASS (No Bucket Needed Yet)**
- **Current state:** The application stores structured text/JSON/code records in PostgreSQL only. There are **no user file upload endpoints** writing to local disk.
- **Recommendation:** No S3/R2 bucket is required for V2.5 launch. Add object storage only if a future milestone introduces user-uploaded assets.

### 9. CORS, HTTPS & Security Headers — **PARTIAL (P1)**
- **Current state:** Defensive headers added in V2.3 (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `x-powered-by` disabled). CORS supports comma-separated origins from `CORS_ORIGIN` with `credentials: true`.
- **Gap:** Add `Strict-Transport-Security` (HSTS) and a carefully tested `Content-Security-Policy` (allowing Monaco Editor & WebGL/Three.js workers if needed) at the edge/reverse proxy.

### 10. Logging, Monitoring & Error Handling — **PARTIAL (P1)**
- **Current state:** `AllExceptionsFilter` catches unhandled exceptions cleanly without leaking stack traces to clients and logs via NestJS `Logger`.
- **Gap:** No structured JSON log format, request ID correlation, uptime monitor, or Sentry/error-tracking integration yet.

### 11. Docker & Docker Compose Configuration — **MISSING PROD DOCKERFILES (P0 if containerizing)**
- **Current state:** `docker-compose.yml` only defines local PostgreSQL. **No `backend/Dockerfile` or `frontend/Dockerfile` exist.**
- **Recommendation:** Add a multi-stage `backend/Dockerfile` (Node 22 Alpine, builds `prisma generate` + `nest build`, runs non-root `node dist/main.js`). The React frontend is best deployed directly as static assets (CDN/edge) rather than maintaining an Nginx container unless self-hosting on a VPS.

### 12. Health Checks & Graceful Shutdown — **PASS**
- **Current state:** `GET /api/v1/health` pings PostgreSQL, returns `200 ok` or `503 degraded` with `latencyMs`, `uptimeSeconds`, and `timestamp`. `app.enableShutdownHooks()` is enabled in `backend/src/main.ts`.
- **Recommendation:** Configure the cloud platform health check path to `/api/v1/health`.

### 13. Database Backup & Recovery — **NOT CONFIGURED (P0)**
- **Current state:** Runbook documented in `docs/deployment-rollback.md`, but no live automated backups exist yet.
- **Recommendation:** Enable automated daily snapshots + PITR on your managed PostgreSQL provider, and rehearse one `pg_restore` into a temporary DB before beta launch.

### 14. CI/CD Readiness — **MISSING WORKFLOWS (P1)**
- **Current state:** No `.github/workflows/` directory exists.
- **Recommendation:** Add a minimal GitHub Actions workflow running `npm ci`, `prisma generate`, `typecheck`, `lint`, `test`, `build`, and `npm audit --omit=dev` on every PR and push to `main`.

---

## Summary Blocker Matrix (To Fix Before V2.5 Launch)

| ID | Priority | Item | Files Involved |
|---|---|---|---|
| B1 | P0 | Remove hardcoded `http://localhost:4000/api/docs` links | `frontend/src/components/layout/AppShell.tsx`, `frontend/src/pages/StatusPage.tsx`, `frontend/src/services/health.ts` |
| B2 | P0 | Add SPA rewrite config (`/* → /index.html`) | `frontend/vercel.json` (or host equivalent) |
| B3 | P0 | Configure `trust proxy` on Express for accurate rate limiting behind cloud proxy | `backend/src/main.ts` |
| B4 | P0 | Same-site domain / cookie strategy so `/auth/refresh` works in browsers | DNS + `AUTH_COOKIE_SAMESITE` (optional env) |
| B5 | P0 | Add production `backend/Dockerfile` (+ `.dockerignore`) | `backend/Dockerfile` |
| B6 | P1 | Gate Swagger `/api/docs` behind `ENABLE_SWAGGER` & update API version | `backend/src/main.ts` |
| B7 | P1 | Add GitHub Actions CI workflow | `.github/workflows/ci.yml` |
| B8 | P0 | Execute `prisma migrate deploy` & verify `pg_restore` on managed Postgres | Staging DB |

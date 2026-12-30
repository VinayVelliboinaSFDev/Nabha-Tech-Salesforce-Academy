# Pre-Deployment & Launch Checklist — V2.4

## Phase A — Fix Audit Blockers (awaiting user approval before editing code)
- [ ] Replace hardcoded `http://localhost:4000/api/docs` links in `AppShell.tsx` and `StatusPage.tsx` with a URL derived from `getApiBaseUrl()`
- [ ] Add SPA rewrite config (`/* → /index.html`) for React Router deep links
- [ ] Add `trust proxy` configuration to `backend/src/main.ts`
- [ ] Gate Swagger `/api/docs` behind `ENABLE_SWAGGER=true` and update version metadata
- [ ] Create production multi-stage `backend/Dockerfile` + `.dockerignore`
- [ ] Add `.github/workflows/ci.yml` (`typecheck`, `lint`, `test`, `build`, `npm audit --omit=dev`)
- [ ] Optional: Add `AUTH_COOKIE_SAMESITE` env option (default `lax`) for edge hosting topologies

## Phase B — Hosted Infrastructure Provisioning (V2.5)
- [ ] Provision managed PostgreSQL 17 with TLS + automated daily backups
- [ ] Provision backend container service pointing to `backend/Dockerfile`
- [ ] Provision frontend static site host pointing to `frontend/dist`
- [ ] Configure custom DNS subdomains (`academy.<domain>` and `api.<domain>`) with HTTPS
- [ ] Set all production environment variables from `PRODUCTION_ENVIRONMENT.md`

## Phase C — Database Migration & Verification
- [ ] Run `npx prisma migrate deploy` against staging/prod DB
- [ ] Confirm `npx prisma migrate status` reports all 7 migrations applied
- [ ] Rehearse one `pg_dump` → `pg_restore` into a disposable database
- [ ] Verify `GET /api/v1/health` returns `200 OK` with `database.status = "up"`

## Phase D — End-to-End Smoke Tests (V2.5 / V2.6)
- [ ] Guest visits landing page, Academy catalogue, sample lesson, Simulations, Playground
- [ ] Student registers, logs in, refreshes session after reload, logs out
- [ ] Student saves lesson progress, bookmark, and note (persists across refresh)
- [ ] Student submits quiz & coding challenge (answers/hidden rules not leaked before submit)
- [ ] Student receives `403 Forbidden` on `/api/v1/admin/overview`
- [ ] Admin logs in, creates CMS draft, submits for review, publishes, rolls back
- [ ] AI Assistant responds in `grounded-local` mode without claiming code execution
- [ ] If enabled: live Salesforce Developer Org OAuth connect + read-only limit check + revoke

## Phase E — Security & Monitoring (V2.6)
- [ ] Confirm HSTS and CSP headers at edge proxy
- [ ] Confirm rate limiting works per real client IP (not shared proxy IP)
- [ ] Configure uptime monitor polling `/api/v1/health` every 60s
- [ ] Enable structured error alerts (e.g., Sentry) before inviting beta students (V2.7)

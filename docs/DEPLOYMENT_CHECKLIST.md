# Render Staging Deployment Checklist — V2.4

## Pre-Deployment (Code Fixes — Awaiting Approval)
- [ ] Bind NestJS server to `0.0.0.0` in `backend/src/main.ts`
- [ ] Add `trust proxy` (`1`) in `backend/src/main.ts`
- [ ] Gate Swagger `/api/docs` behind `ENABLE_SWAGGER` and update API version metadata
- [ ] Replace hardcoded `http://localhost:4000/api/docs` links in `AppShell.tsx` and `StatusPage.tsx`
- [ ] Add `render.yaml` Blueprint (optional, makes staging reproducible)
- [ ] Add `.github/workflows/ci.yml` (`typecheck`, `lint`, `test`, `build`)

## Render Provisioning (V2.5 — After Approval)
- [ ] Create Render Managed PostgreSQL 17 database (staging)
- [ ] Create Render Web Service (`nabha-academy-api-staging`) in same region as Postgres
- [ ] Configure Web Service Build, Pre-Deploy (`npx prisma migrate deploy`), Start, and Health Check (`/api/v1/health`)
- [ ] Set all backend env vars from `docs/PRODUCTION_ENVIRONMENT.md`
- [ ] Create Render Static Site (`nabha-academy-web-staging`) with `VITE_API_URL=/api/v1`
- [ ] Add Rewrite Rules: `/api/v1/*` → backend URL, and `/*` → `/index.html`

## Post-Deployment Verification (Staging Smoke Tests)
- [ ] `GET https://<web-staging>.onrender.com/api/v1/health` returns `200 OK` with `database.status = "up"`
- [ ] Hard refresh on deep links (`/academy`, `/interviews`, `/challenges`, `/assistant`, `/integrations/salesforce`) loads cleanly (no 404)
- [ ] Register → Login → Reload page → Silent `/auth/refresh` succeeds (cookie working!)
- [ ] Student receives `403 Forbidden` on `/api/v1/admin/overview`
- [ ] Quiz/challenge grading works and never leaks answers/hidden tests before submission
- [ ] Optional: Run `prisma/seed.ts` once manually to load sample curriculum
- [ ] Confirm automated backups are enabled on Render Postgres

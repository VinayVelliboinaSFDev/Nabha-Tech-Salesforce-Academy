# Production Readiness Report — V2.3

> **Honesty notice:** This report records **only checks actually executed** and explicitly separates locally verified items from staging/infrastructure rehearsals that require a live database, network, or cloud host.

## Verified locally in this workspace
- [x] **TypeScript strict typecheck:** `npm run typecheck` (backend + frontend)
- [x] **ESLint checks:** `npm run lint` (backend + frontend)
- [x] **Backend unit tests:** `jest` — **10/10 suites, 47/47 tests passed** covering:
  - Curriculum schema integrity (`curriculum.spec.ts`)
  - Health check (`health.service.spec.ts`)
  - RBAC guard (`roles.guard.spec.ts`)
  - Salesforce OAuth crypto, SSRF/SOQL validators, token encryption, refresh, revoke, audit logs (`salesforce.*.spec.ts`)
  - Interview Bank coverage, filtering, and transparent mock scoring (`interviews.service.spec.ts`)
  - Quiz/coding anti-leakage, comment-stripping, grading, achievements, real analytics (`challenges.service.spec.ts`)
  - Admin CMS workflow state machine, immutable versions, non-destructive rollback, RBAC metadata (`admin.cms.service.spec.ts`)
  - AI Assistant PII scrubbing, grounded sources, quota `429`, no-fake-execution prompt (`ai.service.spec.ts`)
- [x] **Frontend unit & component tests:** `vitest run` — **10/10 suites, 26/26 tests passed** covering:
  - Landing, theme persistence, roadmap filtering, simulations, academy catalogue, `/admin` auth/RBAC redirect, `/status` (`App.test.tsx`)
  - Apex Playground simulator safety (`simulator.test.ts`)
  - 2D/3D Simulation & diagram engines (`engine.test.ts`)
  - Real-world projects (`projects.test.ts`)
  - Salesforce Integration page (`SalesforceIntegrationPage.test.tsx`)
  - Interview Prep page (`InterviewsPage.test.tsx`)
  - Challenges & Analytics page (`ChallengesPage.test.tsx`)
  - Admin CMS page (`AdminPage.test.tsx`)
  - AI Assistant page (`AssistantPage.test.tsx`)
- [x] **Production builds:** `nest build` (backend) and `tsc -b && vite build` (frontend)
- [x] **Secret hygiene:** `git ls-files` verified zero `.env` or secret files committed (only `.env.example`)
- [x] **HTTP hardening:** Added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and disabled `x-powered-by` in `backend/src/main.ts`
- [x] **Accessibility baseline:** Skip-to-content link, semantic `<header>/<nav>/<main>/<footer>`, ARIA labels/roles on tabs, dropdowns, modals, reduced-motion support in simulations, and keyboard navigation (`Escape` closes menus)

## Pending live-environment verification (NOT executed in offline sandbox)
These items **must** be executed on staging/production before public launch:
- [ ] Apply all 7 Prisma migrations against a live PostgreSQL instance (`npx prisma migrate deploy`)
- [ ] PostgreSQL `pg_dump` / `pg_restore` backup & restore rehearsal
- [ ] `npm audit --omit=dev` (requires outbound network access in CI)
- [ ] Load/performance testing (e.g., `k6` or `autocannon` against `/api/v1/health`, `/academy/courses`, `/interviews/questions`, `/challenges/quizzes`)
- [ ] Full browser E2E run (Playwright) against live API + seeded PostgreSQL covering guest sample lesson, student login, progress, diagram interaction, simulator, quiz grading, admin publishing, and OAuth redirect handling
- [ ] Live Salesforce Developer Edition Connected App / External Client App OAuth smoke test
- [ ] Production TLS, HSTS, and CSP headers at reverse proxy / CDN

## Content completion tracking (honest counts)
- Approved Academy catalog: **3 courses, 13 modules, 51 published lessons** (`backend/src/curriculum/tracks/`)
- Real-world projects: **30 / 30** authored (`frontend/src/projects/`)
- Interview question bank: **300 / 300+** unique questions (`backend/src/modules/interviews/`)

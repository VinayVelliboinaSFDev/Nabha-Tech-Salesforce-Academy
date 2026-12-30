# Current Tasks

## Project status
Current milestone: V2.3 — Production Readiness (final roadmap milestone)
Status: Code & docs complete; verified locally (live staging DB/load/audit rehearsals documented as pending in `docs/production-readiness-report.md`)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)
- [x] V1.4 — Interactive 2D/3D Simulation Engine (`v1.4.0`)
- [x] V1.5 — Curriculum Batches 1–2 (`v1.5.0-batch2`, **9 / 120** honest count)
- [x] V1.6 — Real-World Projects Batch 1 (`v1.6.0-batch1`, **4 / 30** honest count)
- [x] V1.7 — Apex Playground (`v1.7.0`)
- [x] V1.8 — Salesforce Developer Org Integration (`v1.8.0`)
- [x] V1.9 — Interview Preparation Batch 1 (`v1.9.0-batch1`, **50 / 300+** honest count)
- [x] V2.0 — Challenges & Learning Analytics (`v2.0.0`)
- [x] V2.1 — Admin CMS (`v2.1.0`)
- [x] V2.2 — AI Learning Assistant (`v2.2.0`)

## V2.3 checklist
- [x] HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) & disabled `x-powered-by`
- [x] Git secret hygiene check (only `.env.example` tracked)
- [x] STRIDE threat model (`docs/threat-model.md`)
- [x] Deployment, migration, backup/restore, monitoring & rollback runbook (`docs/deployment-rollback.md`)
- [x] Honest evidence-based readiness report (`docs/production-readiness-report.md`)
- [x] Full local verification: `typecheck`, `lint`, `test` (backend + frontend), and `build`

## Pending staging/production drills
- [ ] Apply all 7 Prisma migrations against live PostgreSQL (`npx prisma migrate deploy`)
- [ ] Live `pg_dump`/`pg_restore` rehearsal, `npm audit --omit=dev` in CI, `k6`/`autocannon` load test, Playwright E2E, and live Salesforce OAuth smoke test

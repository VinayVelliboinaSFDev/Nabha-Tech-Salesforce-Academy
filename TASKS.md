# Current Tasks

## Project status
Current milestone: V2.1 — Admin and Content Management (CMS)
Status: Complete (verified locally; ready for review)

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

## V2.1 checklist
- [x] Prisma models & migration (`CmsContentItem`, `CmsContentVersion`, `AdminAuditLog`, `CmsContentType`, `CmsWorkflowStatus`)
- [x] Server-side RBAC enforcement (`JwtAuthGuard`, `RolesGuard`, `@Roles(Role.ADMIN)`) across every admin CMS & audit endpoint
- [x] Draft → In Review → Published → Archived workflow with explicit transition validation (`AdminCmsService`)
- [x] Immutable content version history & non-destructive rollback (creates a new `DRAFT` version restoring the selected snapshot)
- [x] Supports all 7 content types: `COURSE`, `MODULE`, `LESSON`, `PROJECT`, `QUESTION`, `QUIZ`, `DIAGRAM`
- [x] Admin audit logging for creates, updates, transitions, and rollbacks
- [x] Upgraded frontend `/admin` CMS dashboard (Overview | CMS Content | Audit Logs) with create form, filters, preview, workflow actions, and rollback controls
- [x] Unit tests for workflow transitions, rollback, version history, audit logs, and RBAC metadata (`admin.cms.service.spec.ts`, `AdminPage.test.tsx`)

## Notes / follow-ups
- Next milestone: V2.2 — AI learning assistant (do not start until explicitly requested).
- Apply pending migrations locally when PostgreSQL is running: `set -a && source .env && set +a && cd backend && npx prisma migrate deploy`.

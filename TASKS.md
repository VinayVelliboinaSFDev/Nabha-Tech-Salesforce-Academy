# Current Tasks

## Project status
Current milestone: V1.6 — Real-World Projects (Batch 1 complete: 4 / 30 complete blueprints)
Status: Catalogue, detail walkthrough views, local step checklists, schema tests, and 4 complete scenarios verified locally.

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)
- [x] V1.4 — Interactive 2D/3D Simulation Engine (`v1.4.0`)
- [x] V1.5 — Curriculum Batches 1–2 (`v1.5.0-batch2`, **9 / 120** honest count)

## V1.6 checklist
- [x] Project scenario Zod schema (`frontend/src/projects/schema.ts`) enforcing all mandatory blueprint sections
- [x] 4 complete zero-placeholder project scenarios (`automatic-case-assignment`, `duplicate-account-prevention`, `scheduled-inactive-account-cleanup`, `integration-error-logging-retry`)
- [x] Project catalogue (`/projects`) with difficulty filters and honest `4 / 30` progress badge
- [x] Project detail page (`/projects/:slug`) with business req, current pain, architecture, checkable steps (persisted locally), code, tests, limits, failure handling, security, deployment notes, interview prompts, and simulation links
- [x] Navigation link in `AppShell` and schema validation test (`projects.test.ts`)
- [ ] Author remaining 26 project scenarios in reviewed batches (ongoing)

## Notes / follow-ups
- Next milestone: V1.7 — Apex Playground (do not start until explicitly requested).
- Project checklist progress currently persists in browser `localStorage` (clearly labeled in UI); backend persistence can be added when expanding project tracking.

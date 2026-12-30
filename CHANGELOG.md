# Changelog

All notable project changes are recorded here.

## [1.5.0-batch1] - 2026-12-30 (V1.5 Salesforce Curriculum — Batch 1)
### Added
- Curriculum authoring & review schema (`backend/src/curriculum/curriculum.schema.ts`) enforcing the mandatory lesson structure and official Salesforce doc references.
- All 10 module outlines totaling 120 unique planned lesson slots (`backend/src/curriculum/modules.outline.ts`).
- Batch 1 quality-reviewed lessons (`backend/src/curriculum/lessons/batch1.ts`): Batch Apex isolated transactions, separated CRUD/FLS/Record-Level Sharing, and REST/OAuth 2.0 integrations — linked to V1.4 2D/3D simulations.
- Updated `backend/prisma/seed.ts` to seed a second published course (`salesforce-architecture-core-path`) with Batch 1 lessons (idempotent).
- Added content validation tests (`backend/src/curriculum/curriculum.spec.ts`) and honest progress tracker (`docs/CURRICULUM_PROGRESS.md`: **6 / 120** authored).

## [1.4.0] - 2026-12-30 (V1.4 Interactive 2D/3D Simulation Engine)
- Tagged `v1.4.0` and pushed to `origin/main` (`826aab1`).

## [1.3.0] - 2026-12-30 (V1.3 Academy Engine)
- Tagged `v1.3.0` and pushed to `origin/main` (`10f28e6`).

## [1.2.0] - 2026-12-30 (V1.2 Authentication)
- Tagged `v1.2.0` and pushed to `origin/main` (`bec72e1`).

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
- Tagged `v1.1.0` and pushed to `origin/main` (`5fcf960`).

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
- Tagged `v1.0.0` and pushed to `origin/main` (`119ad79`).

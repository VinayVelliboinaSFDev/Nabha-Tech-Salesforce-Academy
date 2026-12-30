# Current Tasks

## Project status
Current milestone: V1.3 — Academy Engine
Status: Complete (verified locally against PostgreSQL; ready for review)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)

## V1.3 checklist
- [x] Prisma models (`Course`, `Module`, `Lesson`, `LessonStep`, `ContentBlock`, `LessonProgress`, `Bookmark`, `LessonNote`) and migration `20261230062700_academy_engine`
- [x] Idempotent seed script (`backend/prisma/seed.ts`): 1 course, 2 modules, 4 lessons (2 public samples, 1 student-only, 1 draft)
- [x] `OptionalJwtAuthGuard` + `AcademyModule` (`GET /academy/courses` paginated, `GET /academy/courses/:slug`, `GET /academy/lessons/:slug`)
- [x] `ProgressModule` (`GET /progress/me`, `PUT /progress/lessons/:lessonId`, bookmark & note CRUD — isolated per user)
- [x] Protection of unpublished content (`DRAFT` returns `404` to guests and students) and student-only content (`401` to guests)
- [x] Frontend `/academy`, `/academy/courses/:slug`, `/academy/lessons/:slug` (3-pane layout, copyable code blocks, study tools)
- [x] Upgraded `/dashboard` to display real persisted progress & bookmarks for signed-in users
- [x] Backend e2e tests (`academy.e2e-spec.ts` against real PostgreSQL) + frontend test for `/academy`
- [x] Verify `typecheck`, `lint`, unit tests, e2e tests, and production builds

## Notes / follow-ups
- Next milestone: V1.4 — Animated diagram engine (do not start until explicitly requested).
- Minor non-failing React `act(...)` warning in `frontend/src/App.test.tsx` remains optional cleanup.

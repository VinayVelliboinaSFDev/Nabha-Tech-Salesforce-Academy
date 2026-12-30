# Changelog

All notable project changes are recorded here.

## [1.3.0] - 2026-12-30 (V1.3 Academy Engine)
### Added
- Prisma models (`Course`, `Module`, `Lesson`, `LessonStep`, `ContentBlock`, `LessonProgress`, `Bookmark`, `LessonNote`) and enums (`PublishStatus`, `DifficultyLevel`, `ContentBlockType`, `ProgressStatus`) with migration `20261230062700_academy_engine`.
- Idempotent seed script (`backend/prisma/seed.ts`, `npm run prisma:seed`) seeding 1 published course, 2 modules, and 4 lessons (2 public samples, 1 student-only published lesson, 1 unpublished draft).
- `OptionalJwtAuthGuard`, `AcademyModule` (paginated `/api/v1/academy/courses`, `/courses/:slug`, `/lessons/:slug`), and `ProgressModule` (`/api/v1/progress/me`, progress upsert, bookmark add/remove, note upsert/delete).
- Strict visibility enforcement: unpublished drafts return `404` to guests and students; non-sample published lessons return `401` to guests; student progress/bookmarks/notes are isolated per user ID.
- Frontend pages: `/academy` (paginated catalogue with difficulty filter), `/academy/courses/:slug`, and `/academy/lessons/:slug` (responsive 3-pane layout with copyable Apex code blocks, step-by-step execution, Mark Complete, Bookmark, and Study Notes).
- Updated `/dashboard` to show real persisted student progress and bookmarks when signed in.
- Added `backend/test/academy.e2e-spec.ts` (real PostgreSQL) and Academy catalogue test in `frontend/src/App.test.tsx`.

### Verified
- `prisma migrate dev --name academy_engine` applied cleanly; `seed.ts` ran twice idempotently.
- `npm run typecheck`, `npm run lint`, `npm test` (`6/6` backend unit, `7/7` frontend), `npm run test:e2e` (`10/10` across `health`, `auth`, `academy`), and `npm run build` all exited `0`.

## [1.2.0] - 2026-12-30 (V1.2 Authentication)
### Added
- Argon2id auth, JWT access tokens, hashed rotating HttpOnly refresh cookies, password recovery, RBAC guards, rate limiting, and `/login`, `/register`, `/forgot-password`, `/reset-password`, `/admin` views.
- Tagged `v1.2.0` and pushed to `origin/main`.

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
### Added
- Tailwind CSS v4 design tokens, dark/light themes, reusable UI primitives, responsive `AppShell`, and Landing/Dashboard/Roadmap/Status views.
- Tagged `v1.1.0` and pushed to `origin/main`.

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
### Added
- Root npm workspace, Docker Compose PostgreSQL 17, NestJS 11 + Prisma 6 backend, React 19 + Vite 8 frontend, tests, and setup docs.
- Tagged `v1.0.0` and pushed to `origin/main`.

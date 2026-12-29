# Current Tasks

## Project status
Current milestone: V1.1 — UI and Design System
Status: Complete (verified locally; ready for user review and V1.2 approval)

## V1.0 checklist (completed & tagged `v1.0.0`)
- [x] Inspect repository and local prerequisites
- [x] Establish frontend and backend workspaces (npm workspaces)
- [x] Create React + TypeScript + Vite frontend (`frontend/`)
- [x] Create NestJS backend (`backend/`)
- [x] Add PostgreSQL Docker Compose service (`postgres:17-alpine`)
- [x] Configure Prisma (`backend/prisma/schema.prisma`, `PrismaModule`, `PrismaService`)
- [x] Add `.env.example` and `.gitignore`
- [x] Add backend health endpoint (`GET /api/v1/health`) and Swagger (`/api/docs`)
- [x] Verify database connectivity (`status: "ok"`, `database.status: "up"`, HTTP 200)
- [x] Verify frontend/backend startup and live browser health screen
- [x] Add setup documentation (`README.md`)
- [x] Run lint, typecheck, tests (unit + e2e), and production build

## V1.1 checklist
- [x] Design tokens and typography (`frontend/src/styles/tokens.css`, Tailwind CSS v4, Inter + fallbacks)
- [x] Dark/light theme provider with `localStorage` persistence and `prefers-color-scheme` fallback + anti-flash script
- [x] Reusable accessible UI primitives (`Button`, `Badge`, `Card`, `Alert`, `EmptyState`, `Skeleton`, `ThemeToggle`, `BrandMark`)
- [x] Responsive application shell and navigation (`AppShell` with skip link, desktop nav, keyboard-dismissable mobile drawer)
- [x] Landing page (`/`), Dashboard shell (`/dashboard`), Roadmap filter view (`/roadmap`), and System Status (`/status`)
- [x] Zero dead navigation controls; honest empty states and live health data
- [x] Reduced-motion support and visible keyboard focus indicators
- [x] Run typecheck, lint, unit tests, and production builds

## Notes / follow-ups
- Next milestone: V1.2 — Authentication (do not start until explicitly requested).
- Domain Prisma models and migrations begin in V1.2/V1.3.
- `npm audit` advisories from V1.0 dependencies remain tracked for V2.3 review.

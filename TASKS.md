# Current Tasks

## Project status
Current milestone: V1.0 — Foundation
Status: Complete (verified locally; ready to begin V1.1 upon approval)

## V1.0 checklist
- [x] Inspect repository and local prerequisites
- [x] Establish frontend and backend workspaces (npm workspaces)
- [x] Create React + TypeScript + Vite frontend (`frontend/`)
- [x] Create NestJS backend (`backend/`)
- [x] Add PostgreSQL Docker Compose service (`postgres:17-alpine`)
- [x] Configure Prisma (`backend/prisma/schema.prisma`, `PrismaModule`, `PrismaService`)
- [x] Add `.env.example` and `.gitignore`
- [x] Add backend health endpoint (`GET /api/v1/health`) and Swagger (`/api/docs`)
- [x] Verify database connectivity (`status: "ok"`, `database.status: "up"`, HTTP 200)
- [x] Verify frontend/backend startup (`http://localhost:5173`, `http://localhost:4000`)
- [x] Add setup documentation (`README.md`)
- [x] Run lint, typecheck, tests (unit + e2e), and production build

## Notes / follow-ups for later milestones
- Domain Prisma models and migrations begin in V1.2 (Authentication) and V1.3 (Academy engine).
- `npm install` reported npm 11 `allowScripts` notices and 26 transitive audit advisories; review/tighten during V2.3 (or earlier if upgrading dev dependencies).
- `eslint` was pinned to `^9.39.0` for compatibility with `eslint-plugin-react-hooks@5.2.0` (which emits a deprecation notice for ESLint 9).
- Next milestone: V1.1 — UI and design system (do not start until explicitly requested).

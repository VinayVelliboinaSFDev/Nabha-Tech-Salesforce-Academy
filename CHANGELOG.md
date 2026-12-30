# Changelog

All notable project changes are recorded here.

## [1.2.0] - 2026-12-30 (V1.2 Authentication)
### Added
- Prisma auth models (`User`, `RefreshToken`, `PasswordResetToken`, `Role` enum) and initial migration `20261230061224_init_auth`.
- NestJS `AuthModule` (`register`, `login`, `refresh`, `logout`, `forgot-password`, `reset-password`, `me`) using Argon2id password hashing, short-lived JWT access tokens, SHA-256-hashed rotating `HttpOnly` refresh cookies with reuse detection, and strict `class-validator` DTOs.
- Server-side RBAC guards (`JwtAuthGuard`, `RolesGuard`, `@Roles`, `@CurrentUser`) and `AdminModule` (`GET /api/v1/admin/overview`, `ADMIN` only).
- Global and per-route rate limiting using `@nestjs/throttler` and cookie parsing via `cookie-parser`.
- Zod-validated auth env vars in `backend/src/config/env.ts` and placeholders in `.env.example`.
- Frontend `AuthProvider` (access token in memory only), `authApi`, `ProtectedRoute`, reusable `Input` primitive, `/login`, `/register`, `/forgot-password`, `/reset-password`, and `/admin` views, plus role-aware navigation in `AppShell`.
- Tests: `roles.guard.spec.ts` (unit), `auth.e2e-spec.ts` (real PostgreSQL e2e proving guest `401`, student `403`, admin `200`, token rotation/reuse revocation, password reset), and updated `frontend/src/App.test.tsx`.
- Security documentation in `docs/AUTH_SECURITY.md`.

### Verified
- `prisma migrate dev --name init_auth` applied cleanly to PostgreSQL 17.
- `npm run typecheck`, `npm run lint`, `npm test` (Backend Jest `6/6`, Frontend Vitest `6/6`), `npm run test:e2e` (Supertest `7/7`), and `npm run build` all exited `0`.

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
### Added
- Tailwind CSS v4 design tokens, dark/light theme persistence, accessible UI primitives, responsive `AppShell`, and Landing/Dashboard/Roadmap/Status views.
- Fixed `backend/tsconfig.json` (`"incremental": false`) for NestJS watch mode.
- Tagged `v1.1.0` and pushed to `origin/main`.

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
### Added
- Root npm workspace, Docker Compose PostgreSQL 17, NestJS 11 + Prisma 6 backend with `/api/v1/health` and Swagger `/api/docs`, React 19 + Vite 8 frontend, tests, and setup docs.
- Tagged `v1.0.0` and pushed to `origin/main`.

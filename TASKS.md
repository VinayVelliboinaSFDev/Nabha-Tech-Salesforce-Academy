# Current Tasks

## Project status
Current milestone: V1.2 — Authentication
Status: Complete (verified locally against PostgreSQL; ready for user review)

## V1.0 checklist (completed & tagged `v1.0.0`)
- [x] Repository, npm workspaces, React/Vite frontend, NestJS backend, PostgreSQL Docker, Prisma, health API, docs, checks

## V1.1 checklist (completed & tagged `v1.1.0`)
- [x] Design tokens, dark/light themes, reusable accessible UI primitives, responsive shell, landing/dashboard/roadmap/status views

## V1.2 checklist
- [x] Prisma auth schema (`User`, `RefreshToken`, `PasswordResetToken`, `Role`) and migration `20261230061224_init_auth`
- [x] Argon2id password hashing and strict `class-validator` DTOs (self-registration cannot assign `ADMIN`)
- [x] Short-lived JWT access tokens (in memory on frontend) + hashed rotating `HttpOnly` refresh cookies with reuse detection
- [x] Password recovery endpoints (`forgot-password`, `reset-password`) without leaking raw tokens
- [x] Server-side RBAC guards (`JwtAuthGuard`, `RolesGuard`, `@Roles`) and `GET /api/v1/admin/overview`
- [x] Rate limiting via `@nestjs/throttler` on global and sensitive auth routes
- [x] Frontend `AuthContext`, `ProtectedRoute`, `/login`, `/register`, `/forgot-password`, `/reset-password`, and `/admin`
- [x] Unit tests (`RolesGuard`) and PostgreSQL-backed e2e tests (`auth.e2e-spec.ts` proving student `403` on admin API)
- [x] Security documentation (`docs/AUTH_SECURITY.md`)
- [x] Verify `typecheck`, `lint`, unit tests, e2e tests, and production builds

## Notes / follow-ups
- Next milestone: V1.3 — Academy engine (do not start until explicitly requested).
- Outbound email provider for password reset delivery is not yet configured in local development.
- `AuthProvider` emits a minor React `act(...)` warning in `frontend/src/App.test.tsx` (tests pass; clean up if desired).

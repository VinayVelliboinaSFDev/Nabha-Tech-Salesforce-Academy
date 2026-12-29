# Changelog

All notable project changes are recorded here.

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
### Added
- Root npm workspace configuration (`package.json`), `.gitignore`, `.env.example`, and `docker-compose.yml` (`postgres:17-alpine` with healthcheck and persistent volume).
- NestJS 11 backend (`backend/`) with TypeScript strict mode, Zod environment validation, centralized exception filter (`AllExceptionsFilter`), global `ValidationPipe`, CORS configuration, and Swagger UI at `/api/docs`.
- Prisma 6 configuration (`backend/prisma/schema.prisma`) with global `PrismaModule` / `PrismaService` lifecycle and `pingDatabase()` health check.
- `GET /api/v1/health` endpoint returning HTTP 200 when PostgreSQL is reachable and HTTP 503 when degraded.
- React 19 + TypeScript (strict) + Vite 8 frontend (`frontend/`) with an accessible, responsive foundation view showing live backend/database health states (loading, ok, degraded, network error with retry).
- Tests: Jest unit tests (`HealthService`), Supertest e2e tests (`HealthController`), and Vitest + React Testing Library tests (`App`).
- Updated `README.md` with clean-checkout setup instructions, ports, environment variables, and scripts.

### Verified
- `docker compose up -d postgres` (healthy on port `5432`)
- `npm run prisma:generate` (Prisma Client `v6.19.3`)
- `prisma validate` (valid schema with root `.env` exported)
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build` — all exited 0
- Live runtime check: `GET /api/v1/health` returned HTTP 200 (`database.status: "up"`), `/api/docs/` returned HTTP 200, and `http://localhost:5173/` returned HTTP 200.

## Earlier
- Project context and development roadmap created.

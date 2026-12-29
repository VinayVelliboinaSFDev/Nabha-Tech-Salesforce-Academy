# Changelog

All notable project changes are recorded here.

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
### Added
- Tailwind CSS v4 (`@tailwindcss/vite`), `react-router-dom`, `lucide-react`, `clsx`, and `tailwind-merge` in `frontend/`.
- Original Nabha Tech design tokens (`frontend/src/styles/tokens.css`) covering brand palette (Navy, Blue, Cyan, Green, Slate, Amber, Light background), semantic light/dark CSS variables, typography, radii, shadows, skip-link, and `prefers-reduced-motion` support.
- `ThemeProvider` / `useTheme` (`frontend/src/app/ThemeContext.tsx`) with `localStorage` persistence, `prefers-color-scheme` default, and anti-flash initialization in `frontend/index.html`.
- Reusable accessible UI primitives under `frontend/src/components/ui/`: `Alert`, `Badge`, `BrandMark` (original geometric SVG), `Button`, `Card`, `EmptyState`, `Skeleton`, and `ThemeToggle`.
- Responsive `AppShell` (`frontend/src/components/layout/AppShell.tsx`) with desktop navigation, mobile slide-down menu (Escape-key dismissal), skip-to-content link, and footer.
- Four live routed pages (no dead links):
  - `/` (`LandingPage`): hero, schematic lesson workspace SVG preview, 4 platform pillars, and 10-module curriculum outline.
  - `/dashboard` (`DashboardPage`): live backend health card, honest empty states for enrollments/bookmarks/notes, and upcoming milestone cards.
  - `/roadmap` (`RoadmapPage`): V1.0–V2.3 milestones with interactive status filter (`All`, `Completed`, `Current`, `Planned`).
  - `/status` (`StatusPage`): live system health diagnostics and Swagger link.
- Reusable `useHealth` hook and `HealthStatusCard` component.
- Expanded Vitest + RTL tests (`frontend/src/App.test.tsx`) to 6 tests covering landing, theme persistence, roadmap filtering, healthy, degraded (`503`), and error/retry states.

### Changed
- Replaced V1.0 `frontend/src/styles.css` with `frontend/src/styles/tokens.css`.
- Fixed `backend/tsconfig.json` (`"incremental": false`) so `nest start --watch` always emits `dist/main.js` cleanly when `deleteOutDir: true` is enabled.

### Verified
- `npm run typecheck`, `npm run lint`, `npm test` (Backend Jest `2/2`, Frontend Vitest `6/6`), and `npm run build` all exited `0`.

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
### Added
- Root npm workspace configuration (`package.json`), `.gitignore`, `.env.example`, and `docker-compose.yml` (`postgres:17-alpine` with healthcheck and persistent volume).
- NestJS 11 backend (`backend/`) with TypeScript strict mode, Zod environment validation, centralized exception filter (`AllExceptionsFilter`), global `ValidationPipe`, CORS configuration, and Swagger UI at `/api/docs`.
- Prisma 6 configuration (`backend/prisma/schema.prisma`) with global `PrismaModule` / `PrismaService` lifecycle and `pingDatabase()` health check.
- `GET /api/v1/health` endpoint returning HTTP 200 when PostgreSQL is reachable and HTTP 503 when degraded.
- React 19 + TypeScript (strict) + Vite 8 frontend (`frontend/`) with an accessible, responsive foundation view showing live backend/database health states.
- Tests: Jest unit tests (`HealthService`), Supertest e2e tests (`HealthController`), and Vitest + React Testing Library tests (`App`).
- Updated `README.md` with clean-checkout setup instructions, ports, environment variables, and scripts.
- Tagged `v1.0.0` and pushed to `origin/main`.

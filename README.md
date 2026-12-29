# Nabha Tech – Salesforce Academy

This repository is the development workspace for **Nabha Tech – Salesforce Academy**, a visual-first Salesforce learning web application built as a modular monolith.

## Architecture baseline
- **Frontend (`frontend/`):** React 19, TypeScript (strict), Vite 8, Vitest + React Testing Library
- **Backend (`backend/`):** NestJS 11, TypeScript (strict), REST API (`/api/v1`), Swagger (`/api/docs`), Prisma 6, Jest + Supertest
- **Database:** PostgreSQL 17 (Docker Compose)

See `AGENTS.md`, `PROJECT_CONTEXT.md`, `DEVELOPMENT_ROADMAP.md`, and `ARCHITECTURE.md` for full context and delivery rules.

## Prerequisites
- Git
- Node.js `>= 20` (tested on Node `v26.14.0`, npm `11.21.3`)
- Docker Desktop (with Docker Compose)

## Local setup (from a clean checkout)

1. **Create your local environment file**
   ```bash
   cp .env.example .env
   ```
   `.env` is gitignored. Never commit real credentials or secrets.

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start PostgreSQL**
   ```bash
   npm run db:up
   ```
   Confirm the container is healthy:
   ```bash
   docker compose ps
   ```

4. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

5. **Run backend and frontend** (in separate terminals)
   ```bash
   npm run dev:backend
   ```
   ```bash
   npm run dev:frontend
   ```

## Local URLs & ports
| Service | URL |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend Health API | `http://localhost:4000/api/v1/health` |
| Swagger / OpenAPI Docs | `http://localhost:4000/api/docs` |
| PostgreSQL | `localhost:5432` |

## Environment variables (`.env.example`)
| Variable | Purpose |
|---|---|
| `POSTGRES_USER` | PostgreSQL container username |
| `POSTGRES_PASSWORD` | PostgreSQL container password (change for non-local use) |
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_PORT` | Host port mapped to container port `5432` |
| `NODE_ENV` | Runtime environment (`development`, `test`, `production`) |
| `PORT` | Backend HTTP port (default `4000`) |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `VITE_API_URL` | Base API URL used by the React frontend |

> **Note for Prisma CLI commands:** The backend loads `.env` from the repository root (or `backend/.env` if present). When running Prisma CLI commands directly inside `backend/`, export root `.env` first:
> ```bash
> set -a && source .env && set +a && (cd backend && npx prisma validate)
> ```

## Common scripts (run from repo root)
```bash
npm run lint           # ESLint across backend and frontend
npm run typecheck      # TypeScript strict checks across backend and frontend
npm test               # Unit tests (Jest + Vitest)
npm run test:e2e       # Backend Supertest e2e tests
npm run build          # Production build for backend and frontend
npm run db:up          # Start PostgreSQL container
npm run db:down        # Stop Docker Compose services
npm run db:logs        # Tail PostgreSQL container logs
```

## Development policy
Implement one milestone at a time. Run its acceptance checks before moving forward. Keep `TASKS.md` and `CHANGELOG.md` updated. Never commit `.env` or credentials.

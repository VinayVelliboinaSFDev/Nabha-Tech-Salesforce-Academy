# Technical Architecture Baseline

## Architectural style
Start with a modular monolith: one NestJS backend, one PostgreSQL database, and one React frontend. Keep module boundaries clear so components can be separated later if real scale or team ownership requires it. Do not start with microservices.

## Logical architecture

```text
Browser
  |
  v
React + TypeScript (Vite)
  | REST / JSON
  v
NestJS API
  |-- Auth / Users
  |-- Courses / Modules / Lessons
  |-- Diagrams
  |-- Projects
  |-- Playground
  |-- Interviews / Quizzes
  |-- Progress / Bookmarks
  |-- Admin / Audit
  |-- Salesforce Integration
  |-- AI Assistant (later)
  |
  v
Prisma ORM
  |
  v
PostgreSQL

External boundaries:
- Salesforce OAuth/API (optional, server-to-server)
- AI provider (optional, backend only)
- Local file storage initially; object storage later if needed
```

## Suggested repository layout

```text
nabha-tech-salesforce-academy/
  AGENTS.md
  PROJECT_CONTEXT.md
  DEVELOPMENT_ROADMAP.md
  ARCHITECTURE.md
  README.md
  CHANGELOG.md
  TASKS.md
  docker-compose.yml
  .env.example
  frontend/
    src/
      app/
      components/
      features/
      hooks/
      services/
      store/
      types/
      utils/
      styles/
  backend/
    src/
      common/
      config/
      infrastructure/
      modules/
      prisma/
    prisma/
    test/
  docs/
```

## Local development ports (suggested)
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Swagger: `http://localhost:4000/api/docs`
- PostgreSQL: `localhost:5432`
- Prisma Studio: use the configured Prisma command/port; do not assume it is running.

## Backend module boundaries
- auth: authentication and token lifecycle
- users: profiles, roles, preferences
- courses/modules/lessons: curriculum and content
- diagrams: schema validation and diagram definitions
- projects: scenarios and progress
- playground: simulator and submissions
- interviews: questions and mock sessions
- quizzes/challenges: grading and safe evaluation
- progress: bookmarks, notes, achievements, learning activity
- admin: authoring, publishing, audit
- integrations: Salesforce OAuth and approved operations
- ai: provider abstraction and contextual assistance

## Data principles
Use UUID primary keys, UTC timestamps, foreign keys, unique constraints and query indexes. Use Prisma migrations. Prefer relational columns for core relationships; JSONB is for flexible definitions such as diagram graphs and user settings, not as a substitute for relational modeling. Use soft deletion only where recovery/audit requirements justify it.

## API conventions
- Prefix: `/api/v1`
- REST resources with consistent status codes.
- Validate request DTOs.
- Use centralized exception handling.
- Generate OpenAPI/Swagger documentation.
- Never expose database internals or secrets in responses.
- Paginate list endpoints.
- Enforce authorization in backend guards/services.

## Security boundaries
- Password hashes only; never store plaintext passwords.
- Refresh tokens stored hashed where practical.
- Salesforce tokens encrypted at rest and accessible only to backend integration services.
- Least-privilege Salesforce scopes and approved operations.
- Rate limits on auth, simulator, submissions and AI endpoints.
- Never execute arbitrary source on the API host.
- Simulator must have an explicit grammar and resource limits.
- Hidden quiz answers and test expected outputs remain server-side.
- Audit administrative and external-org actions.

## Diagram engine concept
Keep a versioned diagram definition independent from React components. Validate it before rendering. Renderer consumes node/edge/step data and exposes deterministic state transitions. Avoid embedding executable JavaScript in diagram definitions. Provide static fallback and reduced-motion mode.

## Environment
Use `.env.example` for documented variable names and safe placeholders. Keep actual `.env` ignored by Git. Validate required configuration at startup. Do not hardcode secrets, hostnames or credentials.

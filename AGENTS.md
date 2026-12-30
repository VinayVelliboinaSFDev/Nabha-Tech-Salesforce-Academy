# Nabha Tech – Salesforce Academy | AI Agent Instructions

## Mission
Build a production-minded, visual-first Salesforce learning web application. Treat `PROJECT_CONTEXT.md` as the product source of truth, `DEVELOPMENT_ROADMAP.md` as the delivery sequence, and `ARCHITECTURE.md` as the technical baseline.

## Working rules
1. Before changing code, inspect the repository, current branch, package scripts, existing conventions, and relevant files.
2. Implement only the milestone explicitly requested. If none is specified, identify the first incomplete milestone and ask before making broad changes.
3. Never replace working code or restructure the repository without explaining why and obtaining approval for high-impact changes.
4. Prefer small, reviewable changes. Keep frontend, backend, database, and integration responsibilities separated.
5. Do not invent Salesforce platform behavior, APIs, limits, or execution order. Verify uncertain platform details against current official Salesforce documentation and record references in project docs.
6. Do not present placeholders, static mockups, fake buttons, simulated integrations, or the Apex simulator as real Salesforce functionality.
7. Clearly distinguish **simulated execution** (2D Simulation Engine / Apex simulator) from **live Salesforce Developer Org execution**.
8. Validate all API input; enforce authorization on the server; never trust frontend role checks.
9. Never expose passwords, refresh tokens, Salesforce OAuth tokens, secrets, hidden quiz answers, or hidden test expected outputs to the browser.
10. Never execute arbitrary user-supplied code directly on the application host. Use a deliberately limited simulator or a separately isolated execution service.
11. Interactive 2D/3D simulations must represent *real* Salesforce execution semantics (never decorative filler):
    - Always separate **CRUD**, **FLS**, and **Record-Level Sharing** in security simulations.
    - Show separate transaction scopes and governor-limit resets for each Batch Apex `execute()` chunk and Queueable job.
    - Keep simulation content schema-driven (`SimulationScene`, `SimulationStep`, `TelemetrySnapshot`, `InteractiveParam`, `FailureBranch`) and decoupled from rendering code.
    - For 3D scenes (`Three.js + @react-three/fiber@9 + @react-three/drei@10`), use tangible, recognizable procedural low-poly objects, stylized actors, Salesforce-inspired icons, and crisp `<Html>` + `lucide-react` callouts instead of generic abstract cubes/boxes; prefer procedural geometry + `InstancedMesh` over large `.glb` downloads.
12. Add tests for important business logic and update documentation when architecture or behavior changes.
13. Run relevant lint, typecheck, tests, migrations, and build checks after changes. Report commands and actual results; do not claim checks passed if they were not run.
14. Keep `.env` files and credentials out of Git. Maintain `.env.example` with placeholders only.
15. Preserve accessibility, responsive behavior, keyboard support, and reduced-motion preferences.
16. Use meaningful loading, empty, success, and error states. No inert controls.

## Required workflow for every milestone
- Read the relevant context and milestone prompt.
- Inspect current implementation and identify dependencies.
- State a concise implementation plan and files likely to change.
- Implement the milestone only.
- Add/update tests and documentation.
- Run checks and report exact outcomes.
- Update `TASKS.md` and `CHANGELOG.md`.
- Stop at the milestone boundary; do not silently begin the next milestone.

## Definition of done
A milestone is complete only when:
- Its acceptance criteria in `DEVELOPMENT_ROADMAP.md` are met.
- Relevant tests and build checks pass, or failures are explicitly documented.
- No known critical security issue is introduced.
- Setup instructions and environment variables are documented.
- No core flow is represented by a non-functional placeholder.

## Code quality
- TypeScript strict mode where practical.
- Avoid `any`; explain unavoidable exceptions.
- Keep components focused and reusable.
- Keep API contracts typed and validated.
- Use database migrations for schema changes.
- Handle errors centrally and avoid leaking internal stack traces.
- Prefer accessible semantic HTML and consistent design tokens.

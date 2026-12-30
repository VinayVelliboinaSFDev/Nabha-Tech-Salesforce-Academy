# Development Roadmap

Work sequentially. Do not start a later milestone until the current milestone's acceptance criteria are met and recorded.

## Version plan

| Version | Scope | Main deliverable |
|---|---|---|
| V1.0 | Foundation | Repo, React, NestJS, PostgreSQL, Prisma, Docker, env |
| V1.1 | Design system | Branding, navigation, responsive shell, themes |
| V1.2 | Authentication | Guest/student/admin, secure auth and RBAC |
| V1.3 | Academy engine | Courses, modules, lessons, progress, bookmarks |
| V1.4 | Interactive 2D Simulation & Animation Engine | Schema-driven 6-mode simulation runner, 3-panel stage, telemetry HUD, What-If & Failure-Path |
| V1.5 | Curriculum | Structured Salesforce lesson content |
| V1.6 | Real-world projects | Project catalogue and implementation walkthroughs |
| V1.7 | Apex Playground | Monaco and explicitly limited simulator |
| V1.8 | Salesforce connection | Secure OAuth and approved org operations |
| V1.9 | Interview preparation | Question bank and mock interviews |
| V2.0 | Challenges and analytics | Quizzes, coding challenges, progress insights |
| V2.1 | Admin CMS | Content editor, publishing, version history |
| V2.2 | AI learning assistant | Contextual explanations and guided practice |
| V2.3 | Production readiness | Security, performance, accessibility, deployment |

## V1.0 — Foundation
Tasks:
- Inspect repository and machine prerequisites.
- Establish frontend and backend workspaces.
- Create React + TypeScript + Vite frontend.
- Create NestJS backend.
- Add PostgreSQL using Docker Compose.
- Configure Prisma and initial connection.
- Add `.env.example`, `.gitignore`, README.
- Add health endpoint and basic frontend route.
- Add lint, typecheck, test and build scripts.

Acceptance:
- Frontend starts locally.
- Backend starts locally.
- PostgreSQL starts in Docker.
- Backend can connect to PostgreSQL.
- Health endpoint responds.
- No secrets committed.
- Setup instructions work from a clean checkout.

## V1.1 — UI and design system
Tasks:
- Design tokens and typography.
- Responsive application shell and navigation.
- Dark/light theme persistence.
- Landing page and dashboard shell.
- Reusable accessible UI primitives.

Acceptance:
- Desktop/tablet/mobile layouts work.
- Theme switching works.
- Keyboard focus and contrast are checked.
- No dead navigation controls.

## V1.2 — Authentication
Tasks:
- Registration, login, logout, refresh, password recovery flow.
- Argon2id hashing and secure token lifecycle.
- Guest/student/admin roles.
- Server-side authorization guards.
- Frontend auth state and protected routes.

Acceptance:
- Auth flows tested.
- Unauthorized users cannot access protected APIs.
- Student cannot access admin endpoints.
- Tokens and secrets are not exposed in logs or browser storage without an explicit security review.

## V1.3 — Academy engine
Tasks:
- Course/module/lesson models and APIs.
- Lesson content blocks and lesson navigation.
- Published public sample content.
- Student progress, bookmarks and notes.
- Seed a small, high-quality sample curriculum.

Acceptance:
- Guest can view published samples.
- Student progress persists.
- Unpublished content is protected.
- APIs validate and authorize requests.

## V1.4 — Interactive 2D Simulation & Animation Engine
Tasks:
- Define typed, versioned simulation schema (`SimulationScene`, `SimulationStep`, `TelemetrySnapshot`, `InteractiveParam`, `FailureBranch`).
- Build reusable schema-driven 2D simulation runner using React 19 + TypeScript + Framer Motion + custom animated SVG/HTML5 Canvas (React Flow optional for node-based layout only).
- Support the 6 simulation modes: Architecture & Live System, Sequence & Protocol Swimlanes, Execution Timeline & Transaction Scopes, State Machine Transitions, Data Model & Record Transformation, and Code-to-Runtime Sync.
- Implement synchronized 3-panel layout (2D Stage | Beginner/Advanced Explanation | Monaco Code Editor).
- Implement playback controls (Play/Pause/Replay/Prev/Next/0.5x–2x speed), keyboard shortcuts (`←`/`→`, `Space`, `R`), and `prefers-reduced-motion` support.
- Build live Governor-Limit & Transaction Boundary Telemetry HUD (`SOQL`, `DML`, `CPU Time`, `Heap`, `Callouts`) with visual resets per Batch `execute()` chunk / Queueable job.
- Add interactive "What-If" controls, Happy-Path vs. Failure-Path ("Break It") toggle, inspectable entity drawer, and Interview Mode prediction prompts.
- Create verified Salesforce simulations covering Order of Execution, Batch Apex, Queueable Apex, and initial multi-mode showcase scenes.

Acceptance:
- Simulation content is strictly decoupled from rendering code.
- All 6 simulation modes are defined and supported by the modular runner contract.
- Controls, keyboard shortcuts, and `prefers-reduced-motion` work consistently.
- Telemetry accurately reflects Salesforce transaction boundaries and governor-limit resets (explicitly labeled as simulated).
- Schema, reducer state-transition, telemetry, and UI tests pass.

## V1.5 — Curriculum
Tasks:
- Build authoring/content structure.
- Create 10 module outlines and lesson plans.
- Produce lessons in reviewed batches.
- Attach diagrams, code and exercises.
- Add content review metadata.

Acceptance:
- Each published lesson meets the mandatory structure.
- No filler/empty lessons.
- Technical claims are verified.
- Target is 120 quality lessons; track actual completion honestly.

## V1.6 — Projects
Tasks:
- Project catalogue, detail pages, progress.
- Architecture and implementation walkthroughs.
- Tests, failure paths and deployment notes.

Acceptance:
- 30 complete scenarios are available over time.
- Each scenario is testable and includes realistic business context.
- No credentials or customer data in examples.

## V1.7 — Apex Playground
Tasks:
- Monaco integration and editor workspace.
- Explicitly scoped Apex simulator.
- Mock records, SOQL/DML simulation, errors and counters.
- Secure execution boundaries and clear unsupported-feature messages.

Acceptance:
- Simulator tests validate supported grammar/semantics.
- Unsupported code is rejected clearly.
- No arbitrary code runs on the host.
- UI distinguishes simulated output from Salesforce output.

## V1.8 — Salesforce Developer Org integration
Tasks:
- OAuth authorization flow.
- Encrypted server-side token storage.
- Org connection management.
- Approved operations and audit trail.
- Disconnect/revoke and error handling.

Acceptance:
- OAuth state/redirect validation is secure.
- Tokens never reach the browser.
- Least privilege and rate limits are applied.
- Only documented supported operations are exposed.

## V1.9 — Interview preparation
Tasks:
- Categorized question bank and answer pages.
- Search, filters, bookmarks.
- Mock interview sessions and feedback.

Acceptance:
- Question content is accurate and categorized.
- Student progress is persisted.
- Mock interview scoring is transparent.

## V2.0 — Challenges and analytics
Tasks:
- Quiz engine with server-side grading.
- Coding challenges and hidden test cases.
- Achievements and learning analytics.

Acceptance:
- Correct answers/hidden expected outputs are not leaked.
- Submissions are rate-limited and safely evaluated.
- Analytics derive from actual user activity.

## V2.1 — Admin CMS
Tasks:
- Admin content management.
- Diagram authoring/versioning.
- Draft/review/publish workflow.
- Audit logs and content history.

Acceptance:
- All admin APIs enforce server-side RBAC.
- Publishing and version history are tested.
- Content can be safely previewed before publishing.

## V2.2 — AI learning assistant
Tasks:
- Context-aware lesson Q&A.
- Explain code and errors.
- Interview practice and learning recommendations.
- Provider abstraction, quotas, privacy controls.

Acceptance:
- AI responses are grounded in approved content where possible.
- User data is minimized.
- Costs, rate limits and failure states are handled.
- AI never claims to execute code unless an execution result exists.

## V2.3 — Production readiness
Tasks:
- Threat model and security review.
- Performance and load testing.
- Accessibility audit.
- Backup/restore and migration rehearsal.
- Observability and alerting.
- Deployment and rollback documentation.

Acceptance:
- Critical/high security findings resolved or formally accepted.
- Restore process tested.
- Core user journeys pass end-to-end tests.
- Deployment and rollback steps documented.

## Release discipline
Use tags such as `v1.0.0`, `v1.1.0`, etc. Keep `CHANGELOG.md` and `TASKS.md` current. A version is complete only after its acceptance criteria are checked and evidence is recorded.

# Changelog

All notable project changes are recorded here.

## [2.6.0-redesign] - 2027-01-01 (Home/Nav/Lesson Redesign & 3-Course Catalog)
### Changed
- **Navigation & Home (`AppShell.tsx`, `LandingPage.tsx`, `frontend/src/data/academy.ts`):** Renamed `Overview` → `Home`, removed footer `Roadmap` link and Home `View Roadmap` / `Explore delivery plan` buttons, updated hero heading to **Salesforce Systems Mastery** with approved copy, replaced the 10-Module outline with 3-card **Learning Tracks** (*Salesforce Fundamentals*, *Core Apex*, *Advanced Apex*), and derived hero stats dynamically (`3 Courses · 13 Modules · 51 Lessons`).
- **Lesson Viewer (`LessonViewerPage.tsx`):** Removed the Step-by-step execution card, added a safe React inline Markdown formatter (`**bold**` and `` `code` `` with zero `dangerouslySetInnerHTML`), and defensively strips `[BASIC]`/`[BEGINNER]`/`[INTERMEDIATE]`/`[ADVANCED]` labels on Interview Questions.
- **3-Course Catalog (`backend/src/curriculum/tracks/`, `backend/prisma/seed.ts`):** Seed now outputs strictly **Salesforce Fundamentals** (3 modules, 10 lessons — `Multi-Tenant Architecture` stripped of Declarative vs Programmatic, `2. Data Modeling`, `Sales Cloud & Service Cloud Overview`, removed `AppExchange` and `declarative-vs-code-framework`), **Core Apex** (7 modules, 30 lessons), and **Advanced Apex** (3 modules, 11 lessons). Programmatically computes `estimatedHours` from lesson minutes, orders every lesson **Definition → Concept in simple language**, requires one concrete business requirement per Hands-on exercise, removes `[LEVEL]` tags from Interview Q&A, clears legacy courses/modules/steps safely, and moves `draft-trigger-recursion-control` to `sortOrder: 99`.
- **Docs & Tests:** Updated `curriculum.spec.ts`, `App.test.tsx`, `docs/CURRICULUM_PROGRESS.md`, `TASKS.md`, `docs/production-readiness-report.md`, `docs/content/CONTENT_PRODUCTION_PLAN.md`, `docs/DEPLOYMENT_AUDIT.md`, `docs/V2.4_IMPLEMENTATION_PLAN.md`, and deduplicated the 4 root deployment docs to point cleanly to `docs/`.

## [2.5.3-tooling-workbench] - 2026-12-30 (Org Apex Classes Workbench & Live Tooling API)
### Added
- Added Salesforce **Tooling API** support across both Account and Guest (`HttpOnly` cookie) modes: list custom `ApexClass`, fetch full source `Body`, execute anonymous Apex live (`executeAnonymous`, requiring explicit `confirmLiveExecution: true`), and create/update Apex classes (`POST ApexClass` / `MetadataContainer` + `ApexClassMember` + `ContainerAsyncRequest` with guaranteed container cleanup, requiring explicit `confirmDeploy: true`).
- Upgraded `/playground` with 3 explicit modes: **`Simulated Apex`**, **`Org Apex Classes`** (class browser, Monaco editing, Copy to Simulator, live Execute Anonymous, Create/Deploy to Org with explicit confirmation checkbox), and **`Live Org SOQL`**.
- Added strict validators (`validateSalesforceRecordId`, `validateApexClassName`, `validateApexSource`, `validateAnonymousApex`), throttled endpoints, and unit tests in `salesforce.service.spec.ts`.

## [2.5.2-sf-direct-login] - 2026-12-30 (Workbench-Style Direct Salesforce Login)
### Added
- Added ephemeral, bounded, server-side **guest Salesforce OAuth 2.0 + PKCE session store** (`SalesforceGuestSessionStore`, 2-hour TTL, AES-256-GCM encrypted tokens, SHA-256 hashed opaque `HttpOnly` cookie `nabha_sf_session` — zero tokens ever sent to the browser).
- Added `/api/v1/integrations/salesforce/guest/*` endpoints (`status`, `connect`, `connection`, `ops/limits`, `ops/sobjects`, `ops/describe/:sobject`, `ops/query`) with **Production/Developer (`login.salesforce.com`)** vs **Sandbox (`test.salesforce.com`)** selection.
- Updated `/integrations/salesforce` UI so unauthenticated visitors can click **Login with Salesforce** directly (just like Workbench / dataloader.io), while logged-in students retain persistent DB-backed connections and audit logs.
- Added backend and frontend unit test coverage for guest PKCE login, Sandbox selection, read-only SOQL enforcement, token non-exposure, and remote revocation.

## [2.5.1-render-fix] - 2026-12-30 (V2.5 Render Staging Prep)
### Fixed
- Updated `render.yaml` to use `npm ci --include=dev` on both backend and frontend services so `prisma`, `@nestjs/cli`, `typescript`, and `vite` install properly when `NODE_ENV=production` is set.
- Updated `docs/DEPLOYMENT_CHECKLIST.md` to reflect completed V2.4 pre-deployment fixes and the 120-lesson seed step.

## [2.5.0-content-complete] - 2026-12-30 (Interview Question Bank 300/300 — Master Curriculum 100% COMPLETE!)
### Added
- Authored **250 new unique Salesforce interview questions** across 5 modular files (`questions-apex-triggers.ts`, `questions-async-lwc.ts`, `questions-flows-security.ts`, `questions-integrations-data.ts`, `questions-arch-devops.ts`) and wired into `question-bank.ts` (**30 questions × 10 categories = 300 / 300+**).
- Updated `interviews.service.spec.ts` to enforce `>= 300` total, `>= 30` per category, unique IDs, and zero duplicate prompts.
- **MASTER CURRICULUM MILESTONE: 10 / 10 Modules, 120 / 120 Lessons, 30 / 30 Real-World Projects, and 300 / 300+ Interview Questions COMPLETE!**

## [2.4.16-projects-30] - 2026-12-30 (Real-World Projects Batches 3–5 — ALL 30 / 30 COMPLETE!)
### Added
- Authored **Real-World Projects Batches 3, 4 & 5** (`projectsBatch3.ts`, `projectsBatch4.ts`, `projectsBatch5.ts`): remaining 20 production-grade Salesforce project blueprints covering LWC, Data Migration, Order-to-Cash, Lead Routing, CDC Contact Sync, Big Objects Archiving, Platform Events, Inventory Concurrency, Trigger Framework, Multi-Org, Service Console, Secure Files, Notifications, Approval Escalation, Account Hierarchy, Analytics Dashboard, External API Sync, Resilient Async, Security Audit, and Complete Enterprise Capstone.
- **MILESTONE: 30 / 30 Real-World Projects (100.0%) COMPLETE & Zod-validated!**

## [2.4.15-projects-batch2] - 2026-12-30 (Real-World Projects Batch 2 — 10 / 30)
### Added
- Authored **Real-World Projects Batch 2** (`frontend/src/projects/projectsBatch2.ts`): 6 production-grade blueprints (`bulk-case-processing`, `erp-order-integration`, `case-escalation-sla-system`, `opportunity-approval-automation`, `account-team-access-automation`, `dynamic-lwc-data-table`).
- Wired into `frontend/src/projects/data.ts` and validated via `projects.test.ts` (**10 / 30 projects, 33.3%**).

## [2.4.14-curriculum-120] - 2026-12-30 (Curriculum Batches 19–22 — ALL 10 Modules / 120 Lessons COMPLETE!)
### Added
- Authored **Curriculum Batch 19 & Batch 20** (`backend/src/curriculum/lessons/batch19.ts`, `batch20.ts`): all 12 Module 9 Salesforce Architecture lessons (`salesforce-application-architecture`, `apex-design-patterns`, `trigger-framework-architecture`, `separation-of-concerns-modularity`, `governor-limits-architecture`, `transaction-boundaries-savepoints`, `multi-org-strategy-governance`, `integration-architecture-patterns`, `event-driven-architecture-cdc`, `scalability-performance-caching`, `technical-debt-refactoring`, `end-to-end-solution-design`).
- Authored **Curriculum Batch 21 & Batch 22** (`backend/src/curriculum/lessons/batch21.ts`, `batch22.ts`): all 12 Module 10 DevOps & Advanced Salesforce lessons (`salesforce-dx-source-driven`, `salesforce-cli-workflows`, `git-version-control-branching`, `metadata-api-package-xml`, `salesforce-ci-cd-pipelines`, `salesforce-testing-strategy`, `code-quality-pmd-analyzer`, `release-management-hotfixes`, `monitoring-debugging-event-logs`, `advanced-platform-features-cmdt`, `salesforce-ai-agentforce-basics`, `complete-enterprise-delivery-capstone`).
- Wired all 24 lessons into `backend/prisma/seed.ts` under new Course 4 (`Architecture & DevOps`: `1. Salesforce Architecture` + `2. DevOps & Advanced Salesforce` → **4 courses, 12 ordered modules, 120 published lessons + 1 draft test lesson**).
- **MILESTONE: 10 / 10 Modules, 120 / 120 Curriculum Lessons (100.0%) COMPLETE & schema-validated!**

## [2.4.13-batch15-18] - 2026-12-30 (Curriculum Batches 15–18 — Modules 7 & 8 Complete: 96/120)
### Added
- Authored **Curriculum Batch 15 & Batch 16** (`backend/src/curriculum/lessons/batch15.ts`, `batch16.ts`): final 11 Module 7 Integrations lessons (`integration-fundamentals-patterns`, `rest-api-fundamentals-http`, `salesforce-rest-composite-apis`, `soap-api-enterprise-partner-wsdl`, `apex-rest-services-resource`, `apex-http-callouts-timeouts`, `named-external-credentials`, `platform-events-event-driven`, `middleware-mulesoft-patterns`, `bulk-api-2-high-volume`, `integration-reliability-idempotency`).
- Authored **Curriculum Batch 17 & Batch 18** (`backend/src/curriculum/lessons/batch17.ts`, `batch18.ts`): all 12 Module 8 Data Management & LDV lessons (`salesforce-data-management-basics`, `data-loader-import-wizard`, `data-migration-architecture`, `external-ids-upsert-keys`, `soql-query-optimisation-selectivity`, `large-data-volume-ldv-architecture`, `salesforce-indexing-query-plans`, `record-locking-concurrency`, `data-skew-prevention`, `data-archiving-retention-big-objects`, `salesforce-backup-recovery-dr`, `enterprise-data-architecture`).
- Wired all 23 new lessons into `backend/prisma/seed.ts` (added `5. Data Management & Large Data Volumes` module under Course 3 → **10 ordered modules**).
- **8 / 10 Modules (Modules 1–8) are now 12 / 12 COMPLETE!** Honest authored total: **96 / 120 lessons (80.0%)**.

## [2.4.12-batch14] - 2026-12-30 (Curriculum Batch 14 — Module 6 Complete: 12/12)
### Added
- Authored **Curriculum Batch 14** (`backend/src/curriculum/lessons/batch14.ts`): final 5 Module 6 Security lessons (`crud-fls-enforcement-patterns`, `apex-sharing-execution-context`, `secure-soql-dml-injection`, `salesforce-oauth-external-client-apps`, `enterprise-security-architecture`) and wired into `backend/prisma/seed.ts`.
- **6 / 10 Modules (Modules 1–6) are now 12 / 12 COMPLETE!** Honest authored total: **73 / 120 lessons (60.8%)**.

## [2.4.11-batch13] - 2026-12-30 (Curriculum Batch 13 — Module 6 Security Part 1: 7/12)
### Added
- Authored **Curriculum Batch 13** (`backend/src/curriculum/lessons/batch13.ts`): 6 reviewed Module 6 Security lessons (`salesforce-security-model`, `profiles-permission-sets-groups`, `organization-wide-defaults-owd`, `role-hierarchy-access`, `sharing-rules-public-groups`, `manual-and-apex-managed-sharing`) and wired into `backend/prisma/seed.ts`.
- Honest authored total: **68 / 120 lessons (56.7%)**.

## [2.4.10-batch12] - 2026-12-30 (Curriculum Batch 12 — Module 5 Complete: 12/12, HALFWAY!)
### Added
- Authored **Curriculum Batch 12** (`backend/src/curriculum/lessons/batch12.ts`): final 5 Module 5 Flows lessons (`flow-fault-paths-error-handling`, `flow-security-execution-context`, `flow-testing-debugging`, `record-triggered-flow-vs-apex-trigger`, `end-to-end-automation-architecture`) and wired into `backend/prisma/seed.ts`.
- **5 / 10 Modules (Modules 1–5) are now 12 / 12 COMPLETE!** Honest authored total: **62 / 120 lessons (51.7%)**.

## [2.4.9-batch11] - 2026-12-30 (Curriculum Batch 11 — Module 5 Flows Part 1: 7/12)
### Added
- Authored **Curriculum Batch 11** (`backend/src/curriculum/lessons/batch11.ts`): 6 reviewed Module 5 Flows lessons (`salesforce-automation-overview`, `screen-flows-guided-processes`, `scheduled-triggered-flows`, `autolaunched-flows-subflows`, `flow-elements-collection-processing`, `flow-invocable-apex-integration`) and wired into `backend/prisma/seed.ts`.
- Honest authored total: **57 / 120 lessons (47.5%)**.

## [2.4.8-batch10] - 2026-12-30 (Curriculum Batch 10 — Module 4 Complete: 12/12)
### Added
- Authored **Curriculum Batch 10** (`backend/src/curriculum/lessons/batch10.ts`): final 5 Module 4 LWC lessons (`lwc-datatable-inline-edit`, `lwc-reusable-components-slots`, `lwc-error-handling-toasts`, `lwc-jest-testing`, `lwc-performance-accessibility`) and wired into `backend/prisma/seed.ts`.
- **Module 4 (Lightning Web Components) is now 12 / 12 COMPLETE!** Honest authored total: **51 / 120 lessons (42.5%)**.

## [2.4.7-batch9] - 2026-12-30 (Curriculum Batch 9 — Module 4 LWC Part 1: 7/12)
### Added
- Authored **Curriculum Batch 9** (`backend/src/curriculum/lessons/batch9.ts`): 6 reviewed Module 4 LWC lessons (`lwc-architecture-shadow-dom`, `lwc-reactivity-decorators`, `lwc-parent-child-events`, `lwc-lightning-message-service`, `lwc-lightning-data-service`, `lwc-calling-apex-cacheable`) and wired into `backend/prisma/seed.ts`.
- Honest authored total: **46 / 120 lessons (38.3%)**.

## [2.4.6-batch8] - 2026-12-30 (Curriculum Batch 8 — Module 3 Complete: 12/12)
### Added
- Authored **Curriculum Batch 8** (`backend/src/curriculum/lessons/batch8.ts`): final 5 Module 3 Async Apex lessons (`flex-queue-async-limits`, `callouts-from-async-apex`, `batch-error-logging-partial-success`, `testing-async-apex`, `async-design-anti-patterns`) and wired into `backend/prisma/seed.ts`.
- **Module 3 (Async Apex) is now 12 / 12 COMPLETE!** Honest authored total: **40 / 120 lessons (33.3%)**.

## [2.4.5-batch7] - 2026-12-30 (Curriculum Batch 7 — Module 3 Async Apex Part 1: 7/12)
### Added
- Authored **Curriculum Batch 7** (`backend/src/curriculum/lessons/batch7.ts`): 5 reviewed Module 3 Async Apex lessons (`async-apex-comparison-matrix`, `future-methods-limitations`, `transaction-finalizers-retries`, `database-stateful-serialization`, `scheduled-apex-cron-expressions`) and wired into `backend/prisma/seed.ts`.
- Honest authored total: **35 / 120 lessons (29.2%)**.

## [2.4.4-batch6] - 2026-12-30 (Curriculum Batch 6 — Module 2 Complete: 12/12)
### Added
- Authored **Curriculum Batch 6** (`backend/src/curriculum/lessons/batch6.ts`): final 6 Module 2 Apex lessons (`trigger-recursion-control`, `exception-handling-custom-errors`, `apex-governor-limits-guide`, `apex-unit-testing-best-practices`, `dynamic-apex-schema-describe`, `apex-security-user-mode`) and wired into `backend/prisma/seed.ts`.
- **Module 2 (Apex Development) is now 12 / 12 COMPLETE!** Honest authored total: **30 / 120 lessons (25.0%)**.

## [2.4.3-batch5] - 2026-12-30 (Curriculum Batch 5 — Module 2 Apex Part 1: 6/12)
### Added
- Authored **Curriculum Batch 5** (`backend/src/curriculum/lessons/batch5.ts`): 5 reviewed Module 2 Apex lessons (`apex-collections-lists-sets-maps`, `soql-relationships-aggregates`, `sosl-full-text-search`, `dml-statements-vs-database-methods`, `order-of-execution-deep-dive`).
- Honest authored total: **24 / 120 lessons (20.0%)**.

## [2.4.2-batch4] - 2026-12-30 (Curriculum Batch 4 — Module 1 Complete: 12/12)
### Added
- Authored **Curriculum Batch 4** (`backend/src/curriculum/lessons/batch4.ts`): final 5 Module 1 lessons (`reports-dashboards-basics`, `profiles-permission-sets-intro`, `case-management-service-cloud`, `appexchange-managed-packages`, `declarative-vs-code-framework`).
- **Module 1 (Salesforce Fundamentals) is now 12 / 12 COMPLETE!** Honest authored total: **19 / 120 lessons (15.8%)**.

## [2.4.1-curriculum-batch3] - 2026-12-30 (Curriculum Batch 3 + All 120 Outline Titles)
### Added
- Replaced all placeholder outline titles in Modules 5–10 of `backend/src/curriculum/modules.outline.ts` with the official 120-lesson Master Curriculum titles (preserving all 9 previously authored lesson slugs).
- Authored **Curriculum Batch 3** (`backend/src/curriculum/lessons/batch3.ts`): 5 reviewed Module 1 lessons (`sandboxes-release-cycles`, `fields-formulas-rollups`, `salesforce-record-ids`, `validation-rules-duplicate-rules`, `page-layouts-lightning-pages`). Honest authored total: **14 / 120 lessons (11.7%)**.
- Added content governance docs under `docs/content/`.

## [2.4.0] - 2026-12-30 (V2.4 Deployment Audit & Render Staging Prep)
### Added
- Render staging audit and architecture docs under `docs/` (`DEPLOYMENT_AUDIT.md`, `PRODUCTION_ENVIRONMENT.md`, `DEPLOYMENT_ARCHITECTURE.md`, `DEPLOYMENT_CHECKLIST.md`, `V2.4_IMPLEMENTATION_PLAN.md`) plus root audit docs.
- `render.yaml` Blueprint (Render Static Site with `/api/v1/*` same-origin rewrite + `/*` SPA rewrite, NestJS Web Service, Managed PostgreSQL 17).
- `.github/workflows/ci.yml` running `prisma generate`, `typecheck`, `lint`, `test`, and `build` on PRs & pushes to `main`.
### Changed
- Bound NestJS server to `0.0.0.0`, enabled `trust proxy` (`1`) for accurate client IPs behind Render, gated Swagger behind `ENABLE_SWAGGER`, and bumped reported API/health version to `2.4.0`.
- Replaced hardcoded `http://localhost:4000/api/docs` links in `AppShell.tsx` and `StatusPage.tsx` with `getApiDocsUrl()`.

## [2.3.0] - 2026-12-30 (V2.3 Production Readiness)
### Added
- Defensive HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and `x-powered-by` suppression in `backend/src/main.ts`.
- STRIDE threat model (`docs/threat-model.md`).
- Deployment, migration, PostgreSQL backup/restore, observability, and rollback runbook (`docs/deployment-rollback.md`).
- Honest evidence-based production readiness report (`docs/production-readiness-report.md`).
- Verified zero `.env` / secret files tracked in Git and updated roadmap status.

## [2.2.0] - 2026-12-30 (V2.2 AI Learning Assistant)
### Added
- Prisma model & migration (`20261230134800_ai_assistant`) for `AiUsageLog` (token/cost observability without persisting raw user prompts or code).
- Provider-abstracted backend module (`backend/src/modules/ai/`) supporting `grounded-local` (default, zero external calls) and optional `openai-compatible` providers with `AbortController` timeouts.
- Safe prompt builder with PII/secret scrubbing, delimiter wrapping, and strict no-fake-execution policy.
- Per-user daily quota (`AI_DAILY_QUOTA`), `@Throttle` rate limits, grounded source citations, and `GET /api/v1/ai/usage/me`.
- Frontend `/assistant` page wired under `More ▾` dropdown, plus `docs/ai-assistant-config.md` and unit tests (`ai.service.spec.ts`, `AssistantPage.test.tsx`).

## [2.1.0] - 2026-12-30 (V2.1 Admin & Content Management CMS)
### Added
- Prisma models & migration (`20261230134200_admin_cms`) for `CmsContentItem`, `CmsContentVersion`, and `AdminAuditLog` supporting `COURSE`, `MODULE`, `LESSON`, `PROJECT`, `QUESTION`, `QUIZ`, and `DIAGRAM`.
- `AdminCmsService` and expanded `AdminController` strictly gated by `@Roles(Role.ADMIN)` (`JwtAuthGuard` + `RolesGuard`).
- Draft → In Review → Published → Archived workflow state machine, immutable version history snapshots, non-destructive rollback, preview payload API, and paginated admin audit logs.
- Upgraded frontend `/admin` CMS dashboard with Overview (including CMS counts), Content Manager, Preview & Version History, and Audit Logs tabs.
- Tests for workflow validation, rollback, audit logs, RBAC metadata (`admin.cms.service.spec.ts`), and CMS UI (`AdminPage.test.tsx`).

## [2.0.0] - 2026-12-30 (V2.0 Challenges & Learning Analytics)
### Added
- Prisma models & migration (`20261230133800_challenges_analytics`) for `QuizAttempt`, `CodingAttempt`, and `UserAchievement`.
- Server-graded quizzes (3 Salesforce quizzes) and coding challenges (2 bulk-safe Apex challenges) with strict leakage prevention: `correctIndex`, `explanation`, and hidden test rules/expected outputs are never returned before submission.
- Safe isolated static rule evaluator (`backend/src/modules/challenges/challenges.evaluator.ts`) with comment stripping and zero arbitrary host execution.
- Rate-limited submission endpoints (`@Throttle`), automatic achievement unlocking, and real-activity-backed learning analytics (`GET /api/v1/challenges/analytics/me`).
- Frontend `/challenges` page wired inside the `More ▾` navbar dropdown.
- Leakage-prevention, grading, and UI unit tests (`challenges.service.spec.ts`, `ChallengesPage.test.tsx`).

## [1.9.0-batch1] - 2026-12-30 (V1.9 Interview Preparation — Batch 1)
### Added
- Prisma models & migration (`20261230131500_interview_prep`) for `InterviewBookmark` and `MockInterviewSession`.
- Curated Batch 1 question bank (`backend/src/modules/interviews/question-bank.ts`) with **50 unique, non-duplicate questions** (**50 / 300+** honest count) spanning Apex, Triggers, Async Apex, LWC, Flows, Security, Integrations, Data, Architecture, and DevOps. Each includes an accurate answer, practical project context, and rubric points.
- Backend `interviews` module with category/difficulty/search/bookmark filtering, persisted bookmarks, and mock interview sessions with transparent server-side `0–3` self-assessment rubric scoring.
- Frontend `/interviews` page with Question Bank & Mock Interview tabs and `Interviews` nav link in `AppShell`.
- Unit tests (`interviews.service.spec.ts` and `InterviewsPage.test.tsx`).

## [1.8.0] - 2026-12-30 (V1.8 Salesforce Developer Org Integration)
### Added
- Prisma models & migration (`20261230130500_salesforce_integration`) for `SalesforceOAuthState`, `SalesforceConnection`, and `SalesforceAuditLog`.
- Backend module (`backend/src/modules/salesforce/`) implementing OAuth 2.0 Web Server Flow with PKCE (`S256`), single-use hashed `state` validation, redirect URI enforcement, AES-256-GCM server-side token encryption, least-privilege scope allowlist, SSRF host validation, `AbortController` timeouts, rate limiting, automatic token refresh, remote revocation on disconnect, and audit logging.
- Approved read-only REST operations only (`limits`, `sobjects`, `describe`, and restricted `SELECT`-only SOQL `query`). Tokens are never returned to the browser.
- Frontend `/integrations/salesforce` page with Live Org vs. Simulated Playground banner, explicit Apex REST limitation disclaimer, read-only Org Explorer, audit trail viewer, and `Org` nav link in `AppShell`.
- Connected App / External Client App setup guide (`docs/salesforce-oauth-setup.md`) with official Salesforce documentation links.
- Mocked unit tests for crypto, validators, service, and frontend page.

## [1.7.0] - 2026-12-30 (V1.7 Apex Playground)
### Added
- Safe, deliberately scoped Apex simulator (`frontend/src/playground/simulator.ts`) supporting primitives, `List<String>`, `System.debug`, bounded `for` loops, mock SOQL/DML on `Account`/`Contact`/`Case`, and simulated governor-limit counters (`SOQL`, `DML`, `Statements`, `Heap`).
- Zero host code execution (`eval`, `Function`, `require`, `process`, `HttpRequest`, async Apex, and `while` loops explicitly rejected).
- Monaco Editor Playground page (`/playground`) with starter sample files (`BulkSOQLDemo.apex`, `GovernorLimitDemo.apex`, `DebugVariables.apex`), Run/Reset controls, output & error panels, Governor Counters, Mock Org Records table, and prominent simulated-output labeling.
- Unit & security tests (`frontend/src/playground/simulator.test.ts`) and `Playground` nav link in `AppShell`.

## [1.6.0-batch1] - 2026-12-30 (V1.6 Real-World Projects — Batch 1)
- Tagged `v1.6.0-batch1` and pushed to `origin/main` (`86f0847`).

## [1.5.0-batch2] - 2026-12-30 (V1.5 Salesforce Curriculum — Batches 1–2)
- Tagged `v1.5.0-batch2` and pushed to `origin/main` (`067e17f`).

## [1.4.0] - 2026-12-30 (V1.4 Interactive 2D/3D Simulation Engine)
- Tagged `v1.4.0` and pushed to `origin/main` (`826aab1`).

## [1.3.0] - 2026-12-30 (V1.3 Academy Engine)
- Tagged `v1.3.0` and pushed to `origin/main` (`10f28e6`).

## [1.2.0] - 2026-12-30 (V1.2 Authentication)
- Tagged `v1.2.0` and pushed to `origin/main` (`bec72e1`).

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
- Tagged `v1.1.0` and pushed to `origin/main` (`5fcf960`).

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
- Tagged `v1.0.0` and pushed to `origin/main` (`119ad79`).

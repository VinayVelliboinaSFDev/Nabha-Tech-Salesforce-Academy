# Current Tasks

## Project status
Current milestone: V2.0 — Challenges and Learning Analytics
Status: Complete (verified locally; ready for review)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)
- [x] V1.4 — Interactive 2D/3D Simulation Engine (`v1.4.0`)
- [x] V1.5 — Curriculum Batches 1–2 (`v1.5.0-batch2`, **9 / 120** honest count)
- [x] V1.6 — Real-World Projects Batch 1 (`v1.6.0-batch1`, **4 / 30** honest count)
- [x] V1.7 — Apex Playground (`v1.7.0`)
- [x] V1.8 — Salesforce Developer Org Integration (`v1.8.0`)
- [x] V1.9 — Interview Preparation Batch 1 (`v1.9.0-batch1`, **50 / 300+** honest count)

## V2.0 checklist
- [x] Prisma models & migration (`QuizAttempt`, `CodingAttempt`, `UserAchievement`)
- [x] Server-side graded quizzes (`apex-governor-limits`, `salesforce-security-layers`, `async-apex-transactions`) — `correctIndex` & `explanation` strictly omitted before submission
- [x] Coding challenges (`bulk-safe-account-contact-sync`, `partial-dml-error-handling`) with public & hidden test cases — hidden patterns/expected outputs strictly withheld before and after submission
- [x] Safe isolated static evaluator (`challenges.evaluator.ts`) — comment-stripping, zero `eval`, zero host code execution
- [x] Rate-limited submission endpoints (`@Throttle`), `JwtAuthGuard` enforcement, and achievement unlocking
- [x] Real activity-derived learning analytics (`GET /api/v1/challenges/analytics/me`)
- [x] Frontend `/challenges` page (Quizzes | Coding | Analytics tabs) wired under `More ▾` dropdown
- [x] Tests for grading, comment-stripping, authorization, and leakage prevention (`challenges.service.spec.ts`, `ChallengesPage.test.tsx`)

## Notes / follow-ups
- Next milestone: V2.1 — Admin CMS (do not start until explicitly requested).
- Apply pending migrations locally when PostgreSQL is running: `set -a && source .env && set +a && cd backend && npx prisma migrate deploy`.

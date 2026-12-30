# Current Tasks

## Project status
Current milestone: V2.2 — AI Learning Assistant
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
- [x] V2.0 — Challenges & Learning Analytics (`v2.0.0`)
- [x] V2.1 — Admin CMS (`v2.1.0`)

## V2.2 checklist
- [x] Prisma model & migration (`AiUsageLog`) storing aggregate usage/cost observability without persisting raw prompts or code
- [x] Provider-abstracted `AiAssistantService` (`grounded-local` default + optional `openai-compatible` with `AbortController` timeouts)
- [x] Grounded retrieval over approved academy content (Interview Q&A + Quizzes)
- [x] Safe prompt builder with delimiter isolation & PII/secret scrubbing (emails, Bearer tokens, Org IDs, API keys)
- [x] Explicit no-fake-execution enforcement in system prompt & response contract
- [x] Per-user daily quota (`429`) & `@Throttle` rate limiting
- [x] Frontend `/assistant` workspace wired inside the `More ▾` dropdown
- [x] Configuration & data handling docs (`docs/ai-assistant-config.md`)
- [x] Backend & frontend unit tests (`ai.service.spec.ts`, `AssistantPage.test.tsx`)

## Notes / follow-ups
- Next milestone: V2.3 — Production readiness (do not start until explicitly requested).
- Apply pending migrations locally when PostgreSQL is running: `set -a && source .env && set +a && cd backend && npx prisma migrate deploy`.

# Current Tasks

## Project status
Current milestone: V1.9 — Interview Preparation (Batch 1)
Status: Complete (verified locally; **50 / 300+** curated non-duplicate questions authored across all 10 required domains)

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

## V1.9 checklist
- [x] Prisma models & migration (`InterviewBookmark`, `MockInterviewSession`, `InterviewSessionStatus`)
- [x] Curated Batch 1 question bank (`backend/src/modules/interviews/question-bank.ts`) — **50 unique questions** (5 per category across Apex, Triggers, Async Apex, LWC, Flows, Security, Integrations, Data, Architecture, DevOps) with accurate answers, practical project context, and rubric points
- [x] Backend `interviews` module with search, category/difficulty/bookmark filters, bookmarked-question persistence, and mock interview session lifecycle with transparent server-side `0–3` self-assessment scoring
- [x] Frontend `/interviews` page with Question Bank + Mock Interview tabs, expandable model answers & project context, bookmarks, and session history
- [x] Backend & frontend unit tests (`interviews.service.spec.ts`, `InterviewsPage.test.tsx`)

## Notes / follow-ups
- Next milestone: V2.0 — Challenges and analytics (do not start until explicitly requested).
- Question bank target is 300+ over subsequent reviewed batches (no low-quality duplicate generation).
- Note: Applying `20261230131500_interview_prep` (and `20261230130500_salesforce_integration` if not yet applied) requires a running PostgreSQL instance (`set -a && source .env && set +a && cd backend && npx prisma migrate deploy`).

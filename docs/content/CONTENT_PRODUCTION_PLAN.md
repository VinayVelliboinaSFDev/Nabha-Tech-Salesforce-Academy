# Content Production Plan (Controlled Batches)

Do **not** generate all 120 lessons in a single pass. Author, validate, review, and commit in controlled batches.

## Sequence
- **Prep:** Replace placeholder titles in `backend/src/curriculum/modules.outline.ts` (Modules 5–10) with the official 120-lesson Master Curriculum titles.
- **Batch 1 (M1):** Lessons 1–12 (reuse `multi-tenant-architecture-basics` & `standard-custom-objects-relationships`)
- **Batch 2 (M2):** Lessons 13–24 (reuse `apex-triggers-bulkification-basics`)
- **Batch 3 (M3):** Lessons 25–36 (reuse `batch-apex-isolated-transactions` & `queueable-apex-chaining`)
- **Batch 4 (M4):** Lessons 37–48 (reuse `lwc-lifecycle-hooks`)
- **Batch 5 (M5):** Lessons 49–60 (reuse `record-triggered-flow-before-vs-after`)
- **Batch 6 (M6):** Lessons 61–72 (reuse `crud-fls-record-sharing-layers`)
- **Batch 7 (M7):** Lessons 73–84 (reuse `rest-oauth-integration-basics`)
- **Batch 8 (M8):** Lessons 85–96
- **Batch 9 (M9):** Lessons 97–108
- **Batch 10 (M10):** Lessons 109–120

## Per-Batch QA Gate
1. Schema validation passes (`curriculum.spec.ts`).
2. Code examples bulk-safe, security-accurate, and verified.
3. No duplicated topics or filler text.
4. Official Salesforce documentation references included.
5. `docs/content/CONTENT_PROGRESS.md` and `CHANGELOG.md` updated with exact honest counts.

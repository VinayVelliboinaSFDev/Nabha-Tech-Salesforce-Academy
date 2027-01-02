# Content Production Plan

The Academy has transitioned to the approved **3-course, 13-module, 51-lesson** structured catalog under `backend/src/curriculum/tracks/`:

1. **Salesforce Fundamentals** (`fundamentals.track.ts`) — 3 modules, 10 lessons
2. **Core Apex** (`core-apex-p1.track.ts` + `core-apex-p2.track.ts`) — 7 modules, 30 lessons
3. **Advanced Apex** (`advanced-apex.track.ts`) — 3 modules, 11 lessons

## Per-Lesson Mandatory QA Gate
1. Card 1 is **Definition**; Card 2 is **Concept in simple language** (no Step-by-step execution card).
2. No `[BASIC]`, `[INTERMEDIATE]`, or `[ADVANCED]` prefix tags in Interview Questions.
3. Hands-on exercise specifies **one concrete business requirement** with inputs and expected check.
4. Code examples are bulk-safe, security-accurate (`with sharing`, `WITH USER_MODE` / `stripInaccessible()`), and verified.
5. Official Salesforce documentation references included.
6. `curriculum.spec.ts` validates counts, unique slugs, clean prose, and required fields.

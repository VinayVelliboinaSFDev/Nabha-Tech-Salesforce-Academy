# Current Tasks

## Project status
Current milestone: V1.7 — Apex Playground
Status: Complete (verified locally; ready for review)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)
- [x] V1.4 — Interactive 2D/3D Simulation Engine (`v1.4.0`)
- [x] V1.5 — Curriculum Batches 1–2 (`v1.5.0-batch2`, **9 / 120** honest count)
- [x] V1.6 — Real-World Projects Batch 1 (`v1.6.0-batch1`, **4 / 30** honest count)

## V1.7 checklist
- [x] Pure, safe, deliberately scoped Apex simulator (`frontend/src/playground/simulator.ts`) — zero `eval`, zero `Function`, zero host execution
- [x] Supported subset: primitives, `List<String>`, `System.debug`, bounded `for` loops, mock SOQL (`Account`/`Contact`/`Case`), mock DML (`insert`/`update`/`delete`), governor-limit counters & `LimitException`
- [x] Hard caps on source length, loop iterations, and statement count; explicit rejection of unsupported/dangerous syntax
- [x] Monaco Editor workspace (`/playground`) with sample files, Run/Reset, Output & Error panels, Governor Counter monitor, Mock Org Records table, and prominent **"SIMULATED OUTPUT — NOT LIVE SALESFORCE"** notice
- [x] Simulator & security unit tests (`frontend/src/playground/simulator.test.ts`)
- [x] Verify `typecheck`, `lint`, `test`, and production `build`

## Notes / follow-ups
- Next milestone: V1.8 — Salesforce Developer Org integration (do not start until explicitly requested).

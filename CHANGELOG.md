# Changelog

All notable project changes are recorded here.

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

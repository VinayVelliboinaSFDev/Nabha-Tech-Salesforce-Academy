# Interactive 2D Simulation & Animation Engine (V1.4 — v2.0 Schema)

## Architecture
Content is strictly decoupled from rendering code under `frontend/src/simulations/`:
- `schema.ts`: Versioned (`schemaVersion: '2.0'`) Zod schema + semantic validator (`validateSimulationScene`) enforcing `SimulationScene`, `SimulationStep`, `TelemetrySnapshot`, `InteractiveParam`, `FailureBranch`, and all 6 `SimulationMode` values.
- `engine.ts`: Pure deterministic reducer (`simulationRunnerReducer`) and telemetry calculator (`computeEffectiveTelemetry`) supporting playback, What-If params, Failure-Path overrides, Interview Mode, and entity inspection.
- `SimulationStage2D.tsx`: 60fps Framer Motion + custom animated SVG stage (traveling packets, sequence swimlanes, active/error highlights, clickable keyboard-accessible entities).
- `TelemetryHud.tsx`: Live animated meters for SOQL (`x/100`), DML (`x/150`), CPU Time (`x/10000 ms`), Heap (`x/6 MB`), Callouts (`x/100`), and transaction boundary reset badges — explicitly labeled as **Simulated (not live org)**.
- `SimulationRunner.tsx`: Synchronized **3-panel layout** (2D Stage + Telemetry | Beginner/Advanced Explanation + Interview Mode + JSON Payload Inspector | Synchronized Monaco Code Editor with live line highlighting), keyboard shortcuts (`Space`, `←`, `→`, `R`), and `<MotionConfig reducedMotion="user">`.

## Built-in 6-Mode Showcase Scenes (`frontend/src/simulations/scenes/`)
1. `code-sync` — **Bulkified Trigger: Code-to-Runtime Sync** (Monaco line sync, `bulkified` & `recordVolume` What-If controls, `SOQL 101` failure branch)
2. `timeline` — **Batch Apex Execution Timeline & Limit Resets** (separate transaction IDs + `resetOnEntry: true` per `execute()` chunk, partial DML failure branch)
3. `sequence` — **REST Integration & OAuth 2.0 Swimlanes** (`cacheHit` toggle, ERP timeout branch)
4. `architecture` — **Security Gate: CRUD vs. FLS vs. Record-Level Sharing** (strictly separates all three layers, FLS denial branch)
5. `state-machine` — **Case Lifecycle & Escalation State Machine** (SLA breach & validation rule block branch)
6. `data-model` — **Order-to-Invoice Record Transformation** (Account → Order → Invoice → Payment record flow)

React Flow remains available solely as an optional **Node-Flow Helper** tab for legacy/node-based views (`frontend/src/diagrams/`).

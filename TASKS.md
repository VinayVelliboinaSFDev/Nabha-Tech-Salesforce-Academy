# Current Tasks

## Project status
Current milestone: V1.4 — Interactive 2D Simulation & Animation Engine (`schemaVersion: '2.0'`)
Status: Complete (verified locally; ready to commit/tag `v1.4.0` and review before V1.5)

## Completed milestones
- [x] V1.0 — Foundation (`v1.0.0`)
- [x] V1.1 — UI & Design System (`v1.1.0`)
- [x] V1.2 — Authentication & RBAC (`v1.2.0`)
- [x] V1.3 — Academy Engine (`v1.3.0`)

## V1.4 checklist
- [x] Base project docs pivoted to **Interactive 2D Simulation & Animation Engine**
- [x] `schemaVersion: '2.0'` schema & validator (`SimulationScene`, `SimulationStep`, `TelemetrySnapshot`, `InteractiveParam`, `FailureBranch`)
- [x] Pure reducer & dynamic telemetry calculator (`frontend/src/simulations/engine.ts`)
- [x] Framer Motion + custom animated SVG stage covering all 6 simulation modes (React Flow kept optional as Node-Flow Helper)
- [x] 3 synchronized panels: Interactive 2D Stage | Explanation / Inspector / Interview Mode | Synchronized Monaco Code Editor
- [x] Live Governor-Limit & Transaction Boundary Telemetry HUD (`SOQL`, `DML`, `CPU`, `Heap`, `Callouts`)
- [x] "What-If" sliders/toggles, Happy-Path vs. Failure-Path ("Break It") toggle, JSON payload inspector, and Interview Mode
- [x] 6 verified multi-mode Salesforce scenes (`code-sync`, `timeline`, `sequence`, `architecture`, `state-machine`, `data-model`)
- [x] Procedural low-poly 3D asset library (`Three.js + @react-three/fiber@9 + @react-three/drei@10`) under `frontend/src/simulations/assets3d/` with People/Actors, Metaphor Props, Salesforce 3D Icons, and `<Html>` + `lucide-react` callout badges
- [x] Lazy-loaded `2D / 3D` stage switcher inside `SimulationRunner` (schema extended with `assetType`, `icon`, `animationState`)
- [x] Schema, reducer, telemetry, Batch reset, and UI tests (`engine.test.ts` `5/5`, `diagrams/engine.test.ts` `4/4`, `App.test.tsx` `8/8`)
- [x] Docs (`docs/SIMULATION_ENGINE.md`), `typecheck`, `lint`, `test`, and `build` verified

## Notes / follow-ups
- Next milestone: V1.5 — Curriculum content (do not start until explicitly requested).
- Vite chunk-size warning (>500 kB) from `@monaco-editor/react` + `@xyflow/react` + `framer-motion` is tracked for code-splitting in V2.3.

# Changelog

All notable project changes are recorded here.

## [1.4.0] - 2026-12-30 (V1.4 Interactive 2D Simulation & Animation Engine)
### Added
- Pivoted base documentation (`AGENTS.md`, `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `milestone-prompts/V1.4.md`, `TASKS.md`) to **Interactive 2D Simulation & Animation Engine**.
- Installed `@monaco-editor/react` (`4.7.0`), `@xyflow/react` (`13.1.0`), and `framer-motion` (`15.0.3`) in `frontend/`.
- Built `schemaVersion: '2.0'` schema & validator (`frontend/src/simulations/schema.ts`) and pure reducer + dynamic telemetry engine (`frontend/src/simulations/engine.ts`).
- Built `SimulationStage2D` (Framer Motion + custom animated SVG with traveling packets & sequence swimlanes), `TelemetryHud` (SOQL/DML/CPU/Heap/Callouts + transaction resets), and 3-panel `SimulationRunner` with synchronized Monaco Code Editor line highlighting, What-If controls, Break-It failure branches, JSON payload inspector, Interview Mode, keyboard shortcuts, and `prefers-reduced-motion`.
- Authored 6 verified multi-mode Salesforce scenes (`code-sync`, `timeline`, `sequence`, `architecture` separating CRUD/FLS/Sharing, `state-machine`, `data-model`).
- Kept React Flow node-based viewer as optional **Node-Flow Helper** tab (`frontend/src/diagrams/`).
- Added `/simulations` route alias alongside `/diagrams`, updated `AppShell` nav label to `Simulations`, and added `docs/SIMULATION_ENGINE.md`.
- Upgraded V1.4 with procedural low-poly **3D Asset Library** (`three` `0.188.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`) under `frontend/src/simulations/assets3d/` (`Actors3D`, `Props3D`, `SalesforceIcons3D`, `Asset3D`, `assetMapper`) and lazy-loaded `SimulationStage3D` with `<Html>` + `lucide-react` floating badges.
- Extended `schema.ts` with `SimulationAssetType`, `SimulationAnimationState`, `assetType`, `icon`, and `animationState`, mapped across all 6 built-in scenes.
- Added `2D / 3D` stage toggle in `SimulationRunner`.
- Tests: `frontend/src/simulations/engine.test.ts` (`5/5`), `frontend/src/diagrams/engine.test.ts` (`4/4`), `frontend/src/App.test.tsx` (`8/8`).

### Verified
- `npm run typecheck`, `npm run lint`, `npm test` (Backend Jest `6/6`, Frontend Vitest `17/17`), and `npm run build` all exited `0`.

## [1.3.0] - 2026-12-30 (V1.3 Academy Engine)
- Tagged `v1.3.0` and pushed to `origin/main`.

## [1.2.0] - 2026-12-30 (V1.2 Authentication)
- Tagged `v1.2.0` and pushed to `origin/main`.

## [1.1.0] - 2026-12-30 (V1.1 UI & Design System)
- Tagged `v1.1.0` and pushed to `origin/main`.

## [1.0.0] - 2026-12-30 (V1.0 Foundation)
- Tagged `v1.0.0` and pushed to `origin/main`.

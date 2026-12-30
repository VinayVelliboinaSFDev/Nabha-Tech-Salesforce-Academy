# Technical Architecture Baseline

## Architectural style
Start with a modular monolith: one NestJS backend, one PostgreSQL database, and one React frontend. Keep module boundaries clear so components can be separated later if real scale or team ownership requires it. Do not start with microservices.

## Logical architecture

```text
Browser
  |
  v
React + TypeScript (Vite)
  | REST / JSON
  v
NestJS API
  |-- Auth / Users
  |-- Courses / Modules / Lessons
  |-- Simulations (schema + definitions)
  |-- Projects
  |-- Playground
  |-- Interviews / Quizzes
  |-- Progress / Bookmarks
  |-- Admin / Audit
  |-- Salesforce Integration
  |-- AI Assistant (later)
  |
  v
Prisma ORM
  |
  v
PostgreSQL

External boundaries:
- Salesforce OAuth/API (optional, server-to-server)
- AI provider (optional, backend only)
- Local file storage initially; object storage later if needed
```

## Suggested repository layout

```text
nabha-tech-salesforce-academy/
  AGENTS.md
  PROJECT_CONTEXT.md
  DEVELOPMENT_ROADMAP.md
  ARCHITECTURE.md
  README.md
  CHANGELOG.md
  TASKS.md
  docker-compose.yml
  .env.example
  frontend/
    src/
      app/
      components/
      features/
      hooks/
      services/
      store/
      types/
      utils/
      styles/
  backend/
    src/
      common/
      config/
      infrastructure/
      modules/
      prisma/
    prisma/
    test/
  docs/
```

## Local development ports (suggested)
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Swagger: `http://localhost:4000/api/docs`
- PostgreSQL: `localhost:5432`
- Prisma Studio: use the configured Prisma command/port; do not assume it is running.

## Backend module boundaries
- auth: authentication and token lifecycle
- users: profiles, roles, preferences
- courses/modules/lessons: curriculum and content
- simulations: schema validation, interactive 2D simulation scenes, telemetry presets, and failure branches
- projects: scenarios and progress
- playground: simulator and submissions
- interviews: questions and mock sessions
- quizzes/challenges: grading and safe evaluation
- progress: bookmarks, notes, achievements, learning activity
- admin: authoring, publishing, audit
- integrations: Salesforce OAuth and approved operations
- ai: provider abstraction and contextual assistance

## Data principles
Use UUID primary keys, UTC timestamps, foreign keys, unique constraints and query indexes. Use Prisma migrations. Prefer relational columns for core relationships; JSONB is for flexible definitions such as diagram graphs and user settings, not as a substitute for relational modeling. Use soft deletion only where recovery/audit requirements justify it.

## API conventions
- Prefix: `/api/v1`
- REST resources with consistent status codes.
- Validate request DTOs.
- Use centralized exception handling.
- Generate OpenAPI/Swagger documentation.
- Never expose database internals or secrets in responses.
- Paginate list endpoints.
- Enforce authorization in backend guards/services.

## Security boundaries
- Password hashes only; never store plaintext passwords.
- Refresh tokens stored hashed where practical.
- Salesforce tokens encrypted at rest and accessible only to backend integration services.
- Least-privilege Salesforce scopes and approved operations.
- Rate limits on auth, simulator, submissions and AI endpoints.
- Never execute arbitrary source on the API host.
- Simulator must have an explicit grammar and resource limits.
- Hidden quiz answers and test expected outputs remain server-side.
- Audit administrative and external-org actions.

## Interactive 2D Simulation & Animation Engine (Schema-Driven Runner)
Content stays strictly decoupled from rendering. One modular runner renders all 6 simulation modes (`architecture`, `sequence`, `timeline`, `state-machine`, `data-model`, `code-sync`) using **React 19 + TypeScript + Framer Motion + custom animated SVG/HTML5 Canvas** (keeping React Flow only as an optional layout helper for node-based views, never as the core animation layer).

Avoid embedding executable JavaScript in scene definitions. Validate every scene at load time, provide static fallback rendering, support `prefers-reduced-motion`, and distinguish simulated telemetry from live Salesforce org execution.

```ts
export type SimulationMode =
  | 'architecture'
  | 'sequence'
  | 'timeline'
  | 'state-machine'
  | 'data-model'
  | 'code-sync';

export interface TelemetrySnapshot {
  transactionId: string;
  transactionLabel: string;
  resetOnEntry?: boolean; // e.g., each Batch Apex execute() chunk
  soqlQueries: { used: number; limit: number }; // sync default: 100
  dmlStatements: { used: number; limit: number }; // sync default: 150
  cpuTimeMs: { used: number; limit: number }; // sync default: 10000
  heapBytes: { used: number; limit: number }; // sync default: 6291456 (6 MB)
  callouts: { used: number; limit: number }; // default: 100
}

export interface InteractiveParam {
  id: string;
  label: string;
  kind: 'slider' | 'toggle' | 'select';
  defaultValue: number | boolean | string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  affectsDescription: string;
}

export interface FailureBranch {
  id: string;
  label: string; // e.g., "LimitException", "Partial DML Failure", "FLS Denial"
  triggerStepId: string;
  errorType: string;
  explanationBeginner: string;
  explanationAdvanced: string;
  telemetryOverride?: Partial<TelemetrySnapshot>;
}

export interface SimulationStep {
  id: string;
  order: number;
  title: string;
  activeEntityIds: string[];
  activeEdgeIds: string[];
  codeLines?: number[]; // synchronized Monaco Editor highlight range
  variables?: Record<string, string>; // runtime memory/variable snapshot
  packetPayload?: Record<string, unknown>; // inspectable payload drawer
  telemetry: TelemetrySnapshot;
  beginnerExplanation: string;
  advancedExplanation: string;
  interviewPrompt?: {
    question: string;
    revealHint: string;
  };
}

export type SimulationAssetType =
  // People & Actors
  | 'avatar-user'
  | 'avatar-admin'
  | 'avatar-developer'
  | 'avatar-customer'
  | 'avatar-bot'
  // Real-World Metaphor Props
  | 'building-multitenant'
  | 'gate-security'
  | 'turnstile'
  | 'padlock'
  | 'conveyor-belt'
  | 'crate-batch'
  | 'mailbox-dispatch'
  | 'api-bridge'
  | 'filing-cabinet'
  | 'glass-vault'
  // Salesforce-Inspired 3D Icons & Badges
  | 'cloud-node'
  | 'db-cylinder'
  | 'bolt-trigger'
  | 'gear-pipeline'
  | 'gauge-pillar';

export type SimulationAnimationState =
  | 'idle'
  | 'active'
  | 'blocked'
  | 'error'
  | 'reset';

export interface SimulationNode {
  id: string;
  label: string;
  subtitle?: string;
  assetType: SimulationAssetType;
  icon: string; // Lucide icon name rendered inside @react-three/drei <Html> badge
  animationState: SimulationAnimationState;
  position: { x: number; y: number; z?: number };
  details: string;
  limitsNote?: string;
}

export interface SimulationScene {
  schemaVersion: '2.0';
  id: string;
  title: string;
  subtitle: string;
  mode: SimulationMode;
  isTeachingModel: boolean;
  simplificationNote: string;
  codeSnippet?: { language: string; filename: string; source: string };
  nodes: SimulationNode[];
  params: InteractiveParam[];
  steps: SimulationStep[];
  failureBranches: FailureBranch[];
  references: Array<{ label: string; url: string }>;
}
```

### 3D Asset Language (`frontend/src/simulation/assets3d/`)
Optional/progressive 3D simulation scenes built with **`Three.js + @react-three/fiber@9 + @react-three/drei@10`** must use tangible, recognizable procedural low-poly objects instead of generic abstract cubes and boxes:
- **People & Actors:** Stylized low-poly **User / Sales Rep** (`avatar-user`), **System Admin** with shield/key badge (`avatar-admin`), **Developer** with laptop (`avatar-developer`), **External Customer** (`avatar-customer`), and **Automated Bot / Integration Agent** (`avatar-bot`) — with subtle idle breathing, walking/approaching gates, and waving/error animations.
- **Real-World Metaphor Props:** **Apartment Building / Multi-Story Pod** (`building-multitenant`), **Security Gates, Turnstiles & Padlocks** (`gate-security`, `turnstile`, `padlock` for CRUD → FLS → OWD → Sharing Rules), **Conveyor Belts / Sorting Trays / Shipping Crates** (`conveyor-belt`, `crate-batch` for Batch Apex `start()` → `execute()` slicing & Queueable jobs), **Mailboxes / Dispatch Trucks / API Bridges** (`mailbox-dispatch`, `api-bridge` for REST callouts, webhooks, Platform Events), and **Filing Cabinets & Glass Vaults** (`filing-cabinet`, `glass-vault` for Objects, Records, Big Objects).
- **Salesforce-Inspired 3D Icons & Badges:** **Cloud Server Nodes** (`cloud-node`), **Database Cylinders & Indexed Stacks** (`db-cylinder`), **Lightning Bolt Tokens** (`bolt-trigger`), **Gear / Pipeline Nodes** (`gear-pipeline`), and **Gauge Pillars / Fuel Tanks** (`gauge-pillar` filling, turning amber/red, and resetting per scope).
- **Crisp Floating Icon Callouts:** `@react-three/drei` `<Html>` badges paired with `lucide-react` icons so every 3D object has a sharp label and icon in both light and dark themes.
- **Performance rule:** Keep procedural low-poly geometry + `InstancedMesh` as the default so scenes load instantaneously without massive `.glb` downloads (use lightweight GLTF/GLB only where clearly helpful).

### Synchronized 3-Panel Stage Layout
- **Panel 1 — Interactive 2D Stage:** Framer Motion + SVG/Canvas simulation stage, live Governor-Limit HUD, What-If parameter controls, Happy-Path vs. Failure-Path ("Break It") toggle, and click-to-inspect entity drawer.
- **Panel 2 — Explanation Panel:** Beginner / Advanced toggle, transaction boundary badge, Interview Mode prediction prompt, and official Salesforce doc references.
- **Panel 3 — Synchronized Monaco Code Editor:** Read-only or playground-linked code with live line highlighting matching the current `SimulationStep.codeLines` and variable/memory state readout.

## Environment
Use `.env.example` for documented variable names and safe placeholders. Keep actual `.env` ignored by Git. Validate required configuration at startup. Do not hardcode secrets, hostnames or credentials.

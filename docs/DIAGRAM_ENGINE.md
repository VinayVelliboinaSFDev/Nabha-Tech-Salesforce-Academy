# Animated Diagram Engine (V1.4)

## Architecture
The diagram engine separates **diagram definitions (pure data)** from **rendering code**:
- `frontend/src/diagrams/schema.ts`: Versioned (`schemaVersion: '1.0'`) Zod schema + semantic validator (`validateDiagramDefinition`) checking duplicate IDs, dangling edge endpoints, and invalid step node/edge references.
- `frontend/src/diagrams/engine.ts`: Pure deterministic playback state reducer (`PLAY`, `PAUSE`, `TOGGLE_PLAY`, `RESTART`, `NEXT`, `PREVIOUS`, `JUMP_TO_STEP`, `SET_SPEED`, `SELECT_NODE`, `SELECT_EDGE`, `SET_MODE`, `RESET_FOR_DIAGRAM`).
- `frontend/src/diagrams/DiagramNodeCard.tsx`: Reusable custom React Flow node card with active, error, and selected states.
- `frontend/src/diagrams/DiagramPlayer.tsx`: Reusable React Flow + Framer Motion renderer supporting Play/Pause, Restart, Prev/Next, Speed (`0.5x`–`2x`), Zoom/Pan/Fit-to-View, Node/Edge Inspector, Beginner/Advanced toggle, keyboard navigation (`Space`, `←`, `→`, `R`), and `<MotionConfig reducedMotion="user">`.

## Built-in demonstration diagrams (V1.4)
All three are explicitly labeled as **Simplified Teaching Models**:
1. **Salesforce Order of Execution** (`frontend/src/diagrams/definitions/orderOfExecution.ts`)
2. **Batch Apex Lifecycle (`Database.Batchable`)** (`frontend/src/diagrams/definitions/batchApex.ts`)
3. **Queueable Apex & Job Chaining** (`frontend/src/diagrams/definitions/queueableApex.ts`)

## Official Salesforce references verified
- Triggers and Order of Execution: https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_execution.htm
- Using Batch Apex: https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm
- Queueable Apex: https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_queueing_jobs.htm
- Transaction Finalizers: https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_transaction_finalizers.htm

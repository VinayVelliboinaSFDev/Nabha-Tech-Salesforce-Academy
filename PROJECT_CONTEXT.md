# Product Context — Nabha Tech – Salesforce Academy

## Product vision
Create an interactive, visual-first Salesforce learning platform. Students should understand concepts through clear explanations, accurate animated architecture diagrams, complete examples, real-world project scenarios, coding practice, and interview preparation. This is a web application, developed locally first.

## Confirmed product decisions
- Product name: Nabha Tech – Salesforce Academy
- Platform: responsive web application
- Initial environment: local development
- Database: custom backend with PostgreSQL; do not use Supabase
- Access model: hybrid — public sample lessons plus student accounts
- Apex practice: limited simulator and optional real Salesforce Developer Org connection
- Themes: dark and light
- Content targets: 120 lessons, 30 project scenarios, 300+ interview questions
- Architecture preference: maintainable modular monolith for the initial product

## Baseline technology
Frontend: React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, React Flow, SVG, Monaco Editor, TanStack Query, Zustand, React Hook Form, Zod.
Backend: Node.js, NestJS, REST, Prisma, PostgreSQL.
Infrastructure: Docker Compose, Git, environment-based configuration.
Testing: Vitest, Jest, Supertest, Playwright, accessibility checks.

Verify compatibility and current stable package versions at implementation time. Do not blindly downgrade or pin outdated versions.

## Main product areas
1. Public landing page
2. Registration, login, password recovery
3. Student dashboard
4. Academy catalogue
5. Course and module pages
6. Lesson viewer
7. Interactive 2D Simulation & Animation Explorer
8. Real-world Salesforce projects
9. Apex playground
10. Salesforce Developer Org integration
11. Interview questions and answers
12. Mock interviews
13. Coding challenges and quizzes
14. Cheatsheets and roadmaps
15. Learning progress, bookmarks, notes
16. Admin content management
17. Contextual AI learning assistant (later milestone)

## Curriculum: 10 modules
1. Salesforce Fundamentals
2. Apex Development
3. Async Apex
4. Lightning Web Components
5. Salesforce Flows and Automation
6. Salesforce Security
7. Salesforce Integrations
8. Data Management and Large Data Volumes
9. Salesforce Architecture
10. Salesforce DevOps and Advanced Salesforce

Content targets are goals, not permission to generate low-quality bulk content. Each lesson must be accurate, useful, reviewed, and complete.

## Mandatory lesson structure
Every full lesson should include:
1. Concept definition in simple language
2. Why it is needed
3. Business requirement/use case
4. Architecture diagram
5. Animated execution flow where relevant
6. Step-by-step execution explanation
7. Complete, coherent code example where applicable
8. Real-world project application
9. Behind-the-scenes platform behavior
10. Governor limits, transaction and security considerations
11. Common mistakes and production best practices
12. Basic-to-advanced interview questions
13. Hands-on exercise
14. Knowledge check with explanation

## Interactive 2D Simulation & Animation Engine is a core feature
Every concept in Nabha Tech must be taught through a reusable, schema-driven **Interactive 2D Simulation & Animation Engine** — not static or slightly animated flowcharts.

Core rendering layer: **React 19 + TypeScript + Framer Motion + custom animated SVG/HTML5 Canvas** for smooth 60fps 2D motion, traveling packets, morphing states, swimlanes, queue buildups, transaction boundary pulses, and animated code-to-runtime connections. **React Flow** may be used only as an optional layout helper for node-based views, not as the core animation layer.

### The 6 Interactive 2D Simulation Modes
All 6 modes are driven by one modular, schema-driven player so content scales to 120 lessons and 30 real-world scenarios without hand-coding every lesson:
1. **Architecture & Live System View:** 2D animated nodes, packet flow, queues, cache hits/misses, and external API callouts.
2. **Sequence & Protocol Swimlanes:** Animated lifelines for LWC ↔ Apex ↔ Database, OAuth handshakes, and REST callouts.
3. **Execution Timeline & Transaction Scopes:** Animated step-by-step bars for Salesforce Order of Execution, Batch Apex `start()` → `execute()` → `finish()` chunks, and clear visual resets at each transaction boundary.
4. **State Machine Transitions:** Interactive Case lifecycles, Approval Processes, and integration retry/backoff loops.
5. **Data Model & Record Transformation:** Animated ERD/object relationships showing records transforming, locking, or splitting across tables.
6. **Code-to-Runtime Sync:** Line-by-line Monaco Editor highlighting synchronized with live 2D visual execution and variable/memory state inspection.

### Mandatory Interactive Learning Capabilities
- **3 Synchronized Panels:** Interactive 2D Stage | Explanation Panel (Beginner / Advanced toggle) | Synchronized Monaco Code Editor.
- **Full Playback & Accessibility:** Play, pause, replay, step forward/back, speed control (`0.5x`–`2x`), keyboard shortcuts (`←` / `→`, `Space`, `R`), and `prefers-reduced-motion` support.
- **Live Telemetry & Governor-Limit HUD:** Real-time animated meters for SOQL (`x/100`), DML (`x/150`), CPU Time (`x/10000 ms`), Heap (`x/6 MB`), Callouts (`x/100`), and transaction boundaries (visually resetting per Batch `execute()` chunk or Queueable job).
- **Interactive "What-If" Simulation Controls:** Sliders and toggles (e.g., batch scope size, record volume, `allOrNone = true/false`, `with sharing` vs `without sharing`, cache hit/miss) that dynamically alter the 2D animation and telemetry numbers.
- **Happy-Path vs. Failure-Path Toggle ("Break It" Mode):** Simulate `LimitException`, partial DML failures, CRUD/FLS/Sharing denials, and callout timeouts.
- **Inspectable Entities:** Clicking any moving packet, record chunk, or node opens an inspector drawer showing payload, record IDs, JSON, or SOQL/DML details.
- **Interview Mode:** Option to hide explanations/code outcomes and prompt prediction questions before revealing the next animated step.

### Required simulation subjects
- Salesforce order of execution and trigger lifecycle
- Batch, Queueable, Future, and Scheduled Apex (with separate transaction scopes and limit resets)
- LWC lifecycle and parent/child communication
- Record-triggered Flow
- Salesforce security: strictly separate **CRUD**, **FLS**, and **Record-Level Sharing**
- REST integration and OAuth 2.0 swimlanes
- Platform Events and Change Data Capture
- Data migration and large data volumes
- Trigger frameworks and transaction boundaries
- Multi-org integration

Simulations must reflect documented Salesforce behavior. Explicitly label simplified teaching models, edge cases, and simulated execution vs. live Salesforce Developer Org execution.

## Real-world project catalogue
Create 30 substantial implementation scenarios. Candidate topics:
- Automatic Case assignment
- Duplicate Account prevention
- Bulk Case processing
- Scheduled inactive Account cleanup
- ERP integration
- Order synchronization
- Case escalation
- Opportunity approval automation
- Account team access automation
- Dynamic LWC data table
- Reusable LWC lookup
- High-volume migration
- Integration error logging
- Retry framework
- Order-to-Cash application
- Lead assignment
- Contact synchronization
- Case archiving
- Platform Event subscriber
- Inventory synchronization
- Enterprise trigger framework
- Multi-org integration
- Customer service application
- Secure document management
- Notification service
- Approval escalation
- Account hierarchy automation
- LWC dashboard
- External API synchronization
- Resilient asynchronous processing

Each project: business requirement, current pain, proposed design, architecture, implementation steps, code, tests, limits/performance, failure handling, security, deployment notes, and interview discussion.

## Apex playground
Use Monaco Editor. Include editor, file list, run controls, output, errors, tests, governor monitor, and explanations.

The simulator may support a clearly documented subset: primitive values, collections, conditionals, loops, basic classes/methods, limited SOQL, mock DML, mock Account/Contact/Case records, selected exceptions, and simulated counters. Label unsupported syntax and semantics. Do not call it a full Apex compiler/runtime.

Real Salesforce execution must be a separate, opt-in integration using a supported and documented mechanism. Do not assume standard REST APIs execute arbitrary Apex source. Keep OAuth credentials server-side, encrypt tokens, apply least privilege, rate limits, timeouts, audit logs, and approved-operation restrictions.

## Design direction
Original Nabha Tech identity. Inspiration reference: https://designed-to-scale.vercel.app/ — use only as high-level inspiration, not copied assets or source.

Suggested palette:
- Navy #102B4E
- Blue #1689E8
- Cyan #38BDF8
- Green #16A34A
- Slate #334155
- Amber #D97706
- Light background #F1F5F9

Use Inter or a similarly legible font, Lucide icons, consistent spacing, clear hierarchy, meaningful motion, dark/light themes, and responsive layouts.

Lesson desktop layout:
- Left: course/module navigation
- Center: lesson explanation, code, exercises, diagrams
- Right: concept inspector/contextual explanation
On mobile, collapse into a clear single-column or tabbed experience.

## Access model
- Guests can view published public sample lessons.
- Students can access account features such as progress, bookmarks, notes, quizzes, and submissions.
- Admins manage content through server-protected endpoints.
- Enforce permissions on the backend, not just in the UI.

## Security and privacy
Use secure password hashing (Argon2id), short-lived access tokens and protected refresh-token lifecycle, RBAC, validation, rate limiting, parameterized ORM queries, safe rich-text rendering, appropriate CSRF protections for cookie-based auth, encrypted integration credentials, secret management, audit logs, and isolated execution. Do not log secrets or sensitive tokens.

## Content and data integrity
Use UUID identifiers, foreign keys, constraints, indexes, UTC timestamps, and migrations. Use JSONB only for flexible structured definitions such as diagram configurations. Never send hidden quiz answers or hidden coding-test expected outputs to clients before grading. Keep content versioning and publishing state explicit.

## Product quality
The product must be genuinely usable, not a collection of static screens. Every visible control should work or be clearly marked as coming later. Provide empty/loading/error states, accessibility, responsive behavior, tests, and setup documentation.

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
7. Animated architecture explorer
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

## Animated learning is a core feature
Build a reusable, data-driven diagram engine rather than one-off animations per lesson.

Required capabilities:
- Play, pause, restart, previous, next
- Adjustable speed
- Zoom, pan, fit-to-view
- Clickable nodes and edges
- Current execution step highlighting
- Data-flow highlighting
- Node/component inspector
- Beginner and advanced explanations
- Accessible keyboard controls and reduced-motion mode

Diagram definitions should describe nodes, edges, ordered execution steps, visual states, explanations, data movement, and error paths. The same renderer should support many lesson diagrams.

Required diagram subjects include:
- Salesforce order of execution and trigger lifecycle
- Batch, Queueable, Future, and Scheduled Apex
- LWC lifecycle and parent/child communication
- Record-triggered Flow
- Salesforce security: object/field permissions versus record-level access
- REST integration and OAuth
- Platform Events and Change Data Capture
- Data migration and large data volumes
- Trigger frameworks and transaction boundaries
- Multi-org integration

Diagrams must reflect documented Salesforce behavior. Explicitly label simplified teaching models and edge cases.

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

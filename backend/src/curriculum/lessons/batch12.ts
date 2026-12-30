import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 12 — Completes Module 5 (Salesforce Flows & Automation: 12 / 12).
 * Milestone: 5 / 10 Modules COMPLETE, 62 / 120 lessons (51.7% — past halfway!).
 */
export const BATCH_12_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'flow-fault-paths-error-handling',
    moduleNumber: 5,
    title: 'Flow Fault Paths & Error Handling',
    summary:
      'Handle DML, Get Records, and Action failures gracefully using Fault Paths, `$Flow.FaultMessage`, Custom Error elements, and centralized error-logging Subflows.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A **Fault Path** is an alternate connector drawn from a Flow element (`Get`, `Create`, `Update`, `Delete`, or `Action`) that executes when that element hits a runtime error. Combined with `$Flow.FaultMessage` and the **Custom Error** element, it prevents raw unhandled exception emails and improves user feedback.',
    whyNeeded:
      'Without Fault Paths, users hit cryptic "An unhandled fault has occurred in this flow" banners, and admins spend hours deciphering generic exception emails without record context.',
    businessUseCase:
      'When a Record-Triggered Flow attempts to update a locked parent `Account`, its Fault Path logs `$Flow.FaultMessage` via a shared `SUB_Log_Error` Subflow and surfaces a clean Custom Error message.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Add a Fault Path to every DML & Action element',
        explanation:
          'Never leave `Create`, `Update`, `Delete`, or external `Action` elements with only a happy-path connector.',
      },
      {
        stepNumber: 2,
        title: 'Capture `$Flow.FaultMessage` & `$Flow.CurrentRecord`',
        explanation:
          'Pass both into a reusable logging Subflow so ops teams know the exact record and failure reason.',
      },
      {
        stepNumber: 3,
        title: 'Show user-friendly recovery UI',
        explanation:
          'In Screen Flows, route to a friendly error screen; in Record-Triggered Flows, use a **Custom Error** element to show a clean inline message.',
      },
    ],
    realWorldApplication:
      'In Record-Triggered Flows, placing a **Custom Error** element on a Fault Path replaces cryptic unhandled error messages with a clear inline message on the exact field.',
    behindTheScenes:
      'If a Fault Path finishes cleanly without a Custom Error element or another failure, Salesforce considers the fault **handled** (rolling back only the failing DML element while allowing the rest of the Flow to continue!).',
    limitsAndSecurity:
      'Never display raw internal SOQL queries, org IDs, or integration tokens inside user-facing Screen Flow fault screens.',
    commonMistakes: [
      'Omitting Fault Paths completely on DML and Action elements.',
      'Sending `$Flow.FaultMessage` directly to external portal/guest users.',
      'Creating a duplicate error-log block in every Flow instead of one reusable Subflow.',
    ],
    bestPractices: [
      'Route all Fault Paths through a single shared `SUB_Log_Error` Subflow.',
      'Use `Custom Error` elements for clear inline feedback in Record-Triggered Flows.',
      'Test fault paths deliberately using Flow Debugger or failing Validation Rules.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which global variable holds the error text inside a Flow Fault Path?',
        answer:
          '`$Flow.FaultMessage`.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you display a clean inline validation message when a Record-Triggered Flow hits an error?',
        answer:
          'Add a **Custom Error** element connected to the Fault Path (or Decision branch) targeting either the record page or a specific field.',
      },
    ],
    handsOnExercise:
      'Add Fault Paths to a 2-step `Create Case` + `Create Task` Flow that routes errors to a reusable logging Subflow and displays a friendly Screen message.',
    knowledgeCheck: {
      question: 'Which Flow element displays a clean inline error message inside a Record-Triggered Flow?',
      options: ['Display Text', 'Custom Error', 'Alert Action', 'Rollback Banner'],
      correctIndex: 1,
      explanation:
        'The **Custom Error** element lets Record-Triggered Flows block a save and show a clean page-level or field-level message.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_build_logic_fault.htm',
      ],
    },
  },
  {
    slug: 'flow-security-execution-context',
    moduleNumber: 5,
    title: 'Flow Security: User Context vs System Context',
    summary:
      'Control exactly what data Flows can read and mutate using User Context, System Context with Sharing, and System Context without Sharing.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Every Flow runs in a specific **execution context** governing CRUD, FLS, and Record-Level Sharing: **User Context** (respects all three layers), **System Context with Sharing** (bypasses CRUD/FLS but enforces sharing), or **System Context without Sharing** (bypasses all three—highest risk!).',
    whyNeeded:
      'Accidentally switching a Screen Flow to *System Context Without Sharing* can expose confidential HR, salary, or cross-region customer records to unauthorized users.',
    businessUseCase:
      'A Partner Portal Screen Flow must run in User Context so partners see only their own Cases, while an internal automated renewal summary runs in System Context with Sharing.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Default to User Context whenever possible',
        explanation:
          'Screen Flows and Autolaunched Flows launched from UI default to User Context safely.',
      },
      {
        stepNumber: 2,
        title: 'Understand Record-Triggered Flow defaults',
        explanation:
          'Record-Triggered Flows and Schedule-Triggered Flows always run in **System Context Without Sharing**—audit what data they expose back to users!',
      },
      {
        stepNumber: 3,
        title: 'Review elevated Flows during security audits',
        explanation:
          'Document an explicit business justification whenever elevating a Screen Flow to System Context.',
      },
    ],
    realWorldApplication:
      'Never display sensitive fields read inside a System-Context Flow back onto a Screen for an unprivileged guest or portal user.',
    behindTheScenes:
      'Even when a Screen Flow runs in User Context, calling an Autolaunched Subflow configured in System Context escalates privileges only inside that Subflow scope.',
    limitsAndSecurity:
      'Distinguish **CRUD**, **FLS**, and **Record-Level Sharing** when choosing Flow context—`System Context with Sharing` enforces ONLY record-level sharing, NOT CRUD or FLS.',
    commonMistakes: [
      'Switching Screen Flows to System Context Without Sharing just to avoid fixing a missing Permission Set.',
      'Assuming `System Context with Sharing` still checks FLS (it does NOT!).',
    ],
    bestPractices: [
      'Fix missing permissions with proper Permission Sets instead of elevating Flow context.',
      'Flag every System-Context Flow for mandatory security review before deployment.',
      'Restrict Experience Cloud Guest User Flow access strictly via least privilege.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the difference between `System Context with Sharing` and `System Context without Sharing` in Flow?',
        answer:
          '`System Context with Sharing` bypasses CRUD/FLS but still enforces record-level sharing rules. `System Context without Sharing` bypasses CRUD, FLS, AND record-level sharing.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why should you fix a missing Permission Set instead of elevating a Screen Flow to System Context?',
        answer:
          'Elevating the Flow bypasses least-privilege security controls across every field/object it touches, risking accidental data leaks.',
      },
    ],
    handsOnExercise:
      'Audit 3 Flows (internal Screen Flow, Guest Portal Flow, nightly Schedule-Triggered Flow) and document the safest execution context for each.',
    knowledgeCheck: {
      question: 'Which security layers does `System Context with Sharing` enforce?',
      options: [
        'CRUD, FLS, and Record-Level Sharing',
        'Only Record-Level Sharing (bypasses CRUD and FLS)',
        'Only Field-Level Security',
        'None of them',
      ],
      correctIndex: 1,
      explanation:
        '`System Context with Sharing` enforces record-level sharing only—it bypasses object CRUD and field-level security.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_distribute_context_data_safety_system_context.htm',
      ],
    },
  },
  {
    slug: 'flow-testing-debugging',
    moduleNumber: 5,
    title: 'Flow Testing, Debugger & Deployment Validation',
    summary:
      'Debug and regression-test Record-Triggered Flows safely using Flow Debugger rollback mode and automated declarative Flow Tests.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Flow Builder includes an interactive **Flow Debugger** (runs in rollback mode by default so test data is not persisted) and **Flow Tests** (declarative automated assertions stored as metadata that validate Record-Triggered Flow paths on every change and deployment).',
    whyNeeded:
      'Activating untested Flows in Production silently breaks opportunity saves, overwrites fields, or blocks integrations.',
    businessUseCase:
      'Before deploying a `Case` priority Flow, an admin saves two automated Flow Tests: `Enterprise_Sev1_Sets_Urgent` (positive path) and `Standard_Case_Unchanged` (negative path).',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run Flow Debugger in rollback mode',
        explanation:
          'Inspect every Decision branch, variable value, and SOQL/DML element on the right-hand debug panel.',
      },
      {
        stepNumber: 2,
        title: 'Convert key scenarios into saved Flow Tests',
        explanation:
          'Define trigger record inputs, expected assertions, and negative/edge cases directly inside Flow Builder.',
      },
      {
        stepNumber: 3,
        title: 'Run Flow Tests alongside Apex tests in CI',
        explanation:
          'Ensure both declarative and programmatic automation stay covered during releases.',
      },
    ],
    realWorldApplication:
      'Remember that Flow Debug Logs show exact Governor-Limit usage counters at the bottom of the trace—always check them for loops!',
    behindTheScenes:
      'Rollback mode executes the Flow inside a savepoint transaction and automatically calls rollback when debugging finishes so zero test mutations remain.',
    limitsAndSecurity:
      'Note that Flow Tests run against a single simulated record in declarative mode; use Apex unit tests when you need 200-record bulkification verification.',
    commonMistakes: [
      'Activating a Flow without running both positive and negative paths in Flow Debugger.',
      'Skipping Flow Tests and relying only on manual QA clicks.',
    ],
    bestPractices: [
      'Save at least one positive and one negative Flow Test per Record-Triggered Flow.',
      'Use Apex tests to verify 200-record bulk safety on critical Flows.',
      'Check governor-limit lines at the bottom of Flow Debug output.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Does running a Record-Triggered Flow in Flow Debugger permanently modify the database?',
        answer:
          'No—by default, Flow Debugger runs in rollback mode and automatically rolls back database changes at the end of the run.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is one important testing gap that declarative Flow Tests do not cover alone?',
        answer:
          'High-volume 200-record bulkification tests—use Apex unit tests to verify Flows remain bulk-safe under batch loads.',
      },
    ],
    handsOnExercise:
      'Define one positive and one negative automated Flow Test (inputs + expected field assertions) for a Before-Save `Opportunity` tier Flow.',
    knowledgeCheck: {
      question: 'Which mode in Flow Debugger prevents test runs from permanently saving records?',
      options: ['Preview Only Mode', 'Rollback Mode', 'Read-Only Mode', 'Dry-Run Export'],
      correctIndex: 1,
      explanation:
        'Rollback Mode executes the full flow path inside a transaction and rolls back all DML when the debug session ends.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_concepts_testing.htm',
      ],
    },
  },
  {
    slug: 'record-triggered-flow-vs-apex-trigger',
    moduleNumber: 5,
    title: 'Record-Triggered Flow vs Apex Trigger Decision Matrix',
    summary:
      'Apply a crisp architectural matrix comparing complexity, bulk performance, testability, limits, and ownership when choosing between Flow and Apex.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Both **Record-Triggered Flows** and **Apex Triggers** respond to DML events (`insert`, `update`, `delete`). Choosing wisely per object avoids fragile mixed automation, CPU bottlenecks, and maintenance friction.',
    whyNeeded:
      'In real enterprise orgs, architects must justify *why* a requirement belongs in Flow vs. Apex using objective engineering trade-offs rather than personal preference.',
    businessUseCase:
      'An org puts simple `Account` same-record field defaults in a Before-Save Flow, while placing complex multi-object `Order` pricing, Maps/Sets lookups, and callout orchestration in an Apex trigger framework.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Assess data-structure complexity',
        explanation:
          'Simple field updates/criteria → Flow. Maps, Sets, nested grouping, recursion frameworks → Apex.',
      },
      {
        stepNumber: 2,
        title: 'Assess performance & volume',
        explanation:
          'High-volume objects processing hundreds of thousands of rows/day generally favor compiled Apex triggers.',
      },
      {
        stepNumber: 3,
        title: 'Avoid splitting one object chaotically',
        explanation:
          'Document a clear per-object automation ownership guide so devs and admins never overwrite each other’s fields.',
      },
    ],
    realWorldApplication:
      'Before-Save Flows execute blazingly fast for same-record defaults and often eliminate simple `before insert/update` triggers completely.',
    behindTheScenes:
      'In the Order of Execution, **Before-Save Flows run BEFORE `before` Apex triggers**, and **After-Save Flows run AFTER `after` Apex triggers**.',
    limitsAndSecurity:
      'Both share the exact same per-transaction governor limits (100 SOQL, 150 DML, 10s sync CPU).',
    commonMistakes: [
      'Putting half the logic for one field in a Flow and the other half in an Apex trigger.',
      'Forcing complex O(n) Map/Set deduplication into a huge spaghetti Flow.',
    ],
    bestPractices: [
      'Maintain a single-page Automation Architecture Map per core object.',
      'Use `@InvocableMethod` Apex actions inside Flows when hybrid power is needed.',
      'Benchmark CPU time on high-volume objects with 200-record bulk tests.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'In the Save Order of Execution, where do Before-Save Flows and After-Save Flows run relative to Apex triggers?',
        answer:
          'Before-Save Flows run **before** `before` Apex triggers. After-Save Flows run **after** `after` Apex triggers.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Name three scenarios where an Apex trigger is strongly preferred over a Record-Triggered Flow.',
        answer:
          'Complex `Map`/`Set` in-memory lookups, strict recursion/bypass frameworks on high-volume objects, or intricate transactional error recovery.',
      },
    ],
    handsOnExercise:
      'Build a 5-row decision matrix evaluating `Case` assignment, `Account` tiering, `Order` pricing engine, `Opportunity` approval notification, and `Invoice` archival.',
    knowledgeCheck: {
      question: 'When both exist on the same object, which executes FIRST on record insert?',
      options: [
        'After-Save Flow',
        'Before Apex Trigger',
        'Before-Save Record-Triggered Flow',
        'Roll-Up Summary recalculation',
      ],
      correctIndex: 2,
      explanation:
        'Before-Save Record-Triggered Flows execute before `before` Apex triggers in Salesforce’s Order of Execution.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/design/decision-guides/trigger-automation',
      ],
    },
  },
  {
    slug: 'end-to-end-automation-architecture',
    moduleNumber: 5,
    title: 'End-to-End Enterprise Automation Architecture',
    summary:
      'Design cohesive multi-tool automation architectures with Flow Trigger Explorer ordering, recursion guards, bypass switches, and observability.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Enterprise automation architecture governs **how** Flows, Apex triggers, Async jobs, and Platform Events cooperate across an org’s lifecycle—ensuring deterministic order, shared bypass controls, clean error observability, and long-term maintainability.',
    whyNeeded:
      'Individually well-built Flows and triggers still break in production when combined without ordering, bypass switches, or shared error logging.',
    businessUseCase:
      'A global CRM standardizes on: 1) Before-Save Flow for simple defaults, 2) One Apex trigger handler framework per core object for complex logic, 3) Custom Metadata bypass flags for migrations, and 4) A single Platform Event error-logging pipeline.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Standardize ordering with Flow Trigger Explorer',
        explanation:
          'Assign explicit **Trigger Order** numbers (`10`, `20`, `30`) on multiple Flows on the same object.',
      },
      {
        stepNumber: 2,
        title: 'Build unified bypass switches',
        explanation:
          'Use a shared Custom Permission or Custom Metadata Type checked by both Flow entry criteria and Apex trigger handlers.',
      },
      {
        stepNumber: 3,
        title: 'Centralize error logging & monitoring',
        explanation:
          'Send both Flow Fault Path errors and Apex exceptions into one unified `Error_Log__c` / alerting dashboard.',
      },
    ],
    realWorldApplication:
      'Keeping spacing (`10`, `20`, `30`) in Flow Trigger Order lets you insert future Flows between existing steps cleanly without renumbering everything.',
    behindTheScenes:
      'Combining synchronous automation (Before-Save Flow + Trigger) with async handoffs (Platform Events / Queueable) keeps user save latency fast while protecting governor limits.',
    limitsAndSecurity:
      'Every automation path must explicitly document its execution context (User vs. System) and security review status.',
    commonMistakes: [
      'No documentation showing which automations fire when a core object (`Account`/`Opportunity`) is saved.',
      'Having separate inconsistent bypass mechanisms for Flows vs. Apex triggers.',
      'Zero centralized error dashboard—errors only discovered when customers complain.',
    ],
    bestPractices: [
      'Use explicit Trigger Order numbers (`10`, `20`, `30`) on Flows.',
      'Share one unified migration bypass Custom Permission across Flows and Apex.',
      'Document every object’s automation flow in version control alongside code.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you guarantee deterministic execution order across multiple Record-Triggered Flows on the same object?',
        answer:
          'Assign explicit **Trigger Order** values inside Flow Trigger Explorer (leaving gaps like `10`, `20`, `30` for future insertions).',
      },
      {
        difficulty: 'ADVANCED',
        question: 'How do you design a single bypass mechanism that works across BOTH Flows and Apex triggers during a data migration?',
        answer:
          'Create a Custom Permission (e.g., `Bypass_Automation`) assigned temporarily to the migration user, and check `!$Permission.Bypass_Automation` in Flow entry conditions and Apex handlers.',
      },
    ],
    handsOnExercise:
      'Sketch an enterprise automation blueprint for `Opportunity` showing Flow Trigger Order, one Apex handler, a shared bypass Custom Permission, and unified error logging.',
    knowledgeCheck: {
      question: 'Which metadata feature allows controlling execution order across multiple Record-Triggered Flows on the same object?',
      options: [
        'Flow Trigger Order (Trigger Explorer)',
        'Workflow Priority',
        'Validation Order',
        'Profile Assignment',
      ],
      correctIndex: 0,
      explanation:
        'Flow Trigger Explorer lets admins configure explicit Trigger Order numbers to guarantee deterministic execution.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_orchestrate_trigger_explorer.htm',
      ],
    },
  },
];

import type { FullLessonContent } from '../curriculum.schema';

export const BATCH_2_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'queueable-apex-chaining',
    moduleNumber: 3,
    title: 'Queueable Apex, Non-Primitives & Job Chaining',
    summary:
      'Run background tasks with complex state, optional delays, sequential chaining, and System.Finalizer recovery.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: true,
    simulationSceneId: 'batch-apex-timeline',
    conceptDefinition:
      'Queueable Apex (`System.Queueable`) is Salesforce’s modern alternative to `@future` methods. It supports non-primitive types (sObjects, custom wrappers), returns an `AsyncApexJob` ID for tracking, and lets you chain sequential jobs.',
    whyNeeded:
      '`@future` methods only accept primitive parameters, cannot return a job ID, and cannot chain directly to another job. Queueable solves all three limitations cleanly.',
    businessUseCase:
      'When an Order closes, sync customer details to an external billing API (step 1) and then notify a fulfillment service (step 2) strictly in order, logging any failure with a `System.Finalizer`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Enqueue with System.enqueueJob()',
        explanation:
          'Caller submits the job and receives an AsyncApexJob ID immediately. If the caller transaction rolls back, the queued job is discarded.',
        highlight: 'Max 50 enqueues / sync tx',
      },
      {
        stepNumber: 2,
        title: 'Execute asynchronously with non-primitive state',
        explanation:
          'The job runs in its own async transaction with fresh governor limits and access to passed sObjects or custom classes.',
        highlight: 'Fresh async limits',
      },
      {
        stepNumber: 3,
        title: 'Chain next job or run Finalizer',
        explanation:
          'Chain another Queueable inside `execute()` (default stack depth 5, configurable via `AsyncOptions`). Attach a `System.Finalizer` for error recovery.',
        highlight: 'Resilient chaining',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'OrderSyncQueueable.cls',
      source: `public with sharing class OrderSyncQueueable implements Queueable, Database.AllowsCallouts, Finalizer {
    private final Set<Id> orderIds;

    public OrderSyncQueueable(Set<Id> orderIds) {
        this.orderIds = orderIds;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        // Perform callout or async processing here
        if (!Test.isRunningTest() && !orderIds.isEmpty()) {
            // System.enqueueJob(new FollowUpNotificationJob(orderIds));
        }
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION) {
            System.debug(LoggingLevel.ERROR, ctx.getException().getMessage());
        }
    }
}`,
    },
    realWorldApplication:
      'Multi-step external API orchestrations, asynchronous PDF generation, post-commit notifications, and decoupled retry pipelines.',
    behindTheScenes:
      'Queueable jobs sit in the async job queue after the enqueuing transaction commits. You can also specify a 0–10 minute delay with `System.enqueueJob(job, delayMinutes)`.',
    limitsAndSecurity:
      'Up to 50 `System.enqueueJob` calls per synchronous transaction; default max chaining stack depth is 5 (customizable via `AsyncOptions`). Shared daily async execution limit applies (250,000 or 200 × user licenses).',
    commonMistakes: [
      'Passing huge collections of full sObjects into the constructor when only record IDs are needed (wastes heap & risks stale data).',
      'Ignoring unhandled exceptions instead of attaching a `System.Finalizer`.',
    ],
    bestPractices: [
      'Pass record IDs and re-query fresh state inside `execute()` when consistency matters.',
      'Always attach a `System.Finalizer` for critical integration or retry workflows.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How does Queueable Apex differ from @future methods?',
        answer:
          'Queueable accepts non-primitive parameters, returns an AsyncApexJob ID for monitoring, supports job chaining, and works with Transaction Finalizers.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'What happens to a Queueable job if the calling trigger rolls back?',
        answer:
          'Salesforce discards the queued job so no orphaned async work runs for uncommitted records.',
      },
    ],
    handsOnExercise:
      'Design a 2-step Queueable chain: Job 1 fetches updated tracking numbers via callout, and Job 2 updates Case records. Sketch what happens in the Finalizer if Job 1 times out.',
    knowledgeCheck: {
      question: 'What is the default maximum stack depth for chained Queueable jobs?',
      options: ['1 job', '5 jobs', '50 jobs'],
      correctIndex: 1,
      explanation:
        'Salesforce enforces a default stack depth of 5 for chained Queueable jobs (configurable via AsyncOptions where permitted).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_queueing_jobs.htm',
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_transaction_finalizers.htm',
      ],
    },
  },
  {
    slug: 'lwc-lifecycle-hooks',
    moduleNumber: 4,
    title: 'LWC Lifecycle Hooks Deep Dive',
    summary:
      'Master constructor, connectedCallback, renderedCallback, disconnectedCallback, and errorCallback execution order.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Lightning Web Components provide standard Web Component lifecycle hooks that let you run setup, DOM adjustments, cleanup, and error recovery at exact moments in a component’s life.',
    whyNeeded:
      'Putting side effects in the wrong hook (for example, infinite state mutations inside `renderedCallback` or leaking event listeners without `disconnectedCallback`) causes subtle bugs and slow UIs.',
    businessUseCase:
      'A live Case Dashboard LWC subscribes to a Lightning Message Service channel on mount, guards against duplicate DOM setup on re-renders, and unsubscribes cleanly when the user navigates away.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'constructor()',
        explanation:
          'Runs first when the component instance is created (must call `super()`). Do not access child elements or host attributes yet.',
        highlight: 'Top-down',
      },
      {
        stepNumber: 2,
        title: 'connectedCallback()',
        explanation:
          'Fires when the element is inserted into the DOM. Ideal for initial data fetches or event/LMS subscriptions.',
        highlight: 'Safe for setup',
      },
      {
        stepNumber: 3,
        title: 'renderedCallback() & disconnectedCallback()',
        explanation:
          '`renderedCallback()` fires after every render (always guard one-time logic). `disconnectedCallback()` cleans up timers and subscriptions on removal.',
        highlight: 'Guard re-renders & clean up',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'caseMonitorCard.js',
      source: `import { LightningElement } from 'lwc';

export default class CaseMonitorCard extends LightningElement {
    hasInitialized = false;

    constructor() {
        super();
    }

    connectedCallback() {
        // Subscribe to LMS or start imperative Apex load
    }

    renderedCallback() {
        if (this.hasInitialized) {
            return;
        }
        this.hasInitialized = true;
    }

    disconnectedCallback() {
        // Clear intervals and unsubscribe listeners to prevent memory leaks
    }
}`,
    },
    realWorldApplication:
      'Reusable data tables, third-party chart integrations, real-time utility bar widgets, and error boundary parent components using `errorCallback`.',
    behindTheScenes:
      'LWC hooks flow top-down for `constructor()` and `connectedCallback()`, and bottom-up for `renderedCallback()` (children finish rendering before parent).',
    limitsAndSecurity:
      'Always respect Lightning Web Security (LWS) / Locker restrictions, avoid direct cross-shadow DOM manipulation, and unsubscribe listeners in `disconnectedCallback()`.',
    commonMistakes: [
      'Calling a reactive property update unconditionally inside `renderedCallback()`, creating an infinite render loop.',
      'Forgetting to call `super()` as the first line of `constructor()`.',
    ],
    bestPractices: [
      'Use a boolean guard (`hasInitialized`) for one-time work inside `renderedCallback()`.',
      'Clean up timers, subscriptions, and window event listeners in `disconnectedCallback()`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which hook should you use to unsubscribe from Lightning Message Service?',
        answer:
          '`disconnectedCallback()`, because it runs when the component is removed from the DOM, preventing memory leaks.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why does mutating a tracked property inside renderedCallback() often cause an error or slow UI?',
        answer:
          'Because mutating reactive state triggers another re-render, which calls renderedCallback() again in an infinite loop unless guarded.',
      },
    ],
    handsOnExercise:
      'Trace the exact console log order for a parent component containing one child component during initial mount and first click-triggered re-render.',
    knowledgeCheck: {
      question: 'Which lifecycle hook runs first when a component is inserted into the DOM?',
      options: ['renderedCallback()', 'connectedCallback()', 'disconnectedCallback()'],
      correctIndex: 1,
      explanation:
        'connectedCallback() runs when the component is inserted into the DOM, before renderedCallback().',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/create-lifecycle-hooks.html',
      ],
    },
  },
  {
    slug: 'record-triggered-flow-before-vs-after',
    moduleNumber: 5,
    title: 'Record-Triggered Flows: Before-Save vs. After-Save',
    summary:
      'Choose Fast Field Updates vs. Actions and Related Records accurately based on Salesforce Order of Execution.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: true,
    simulationSceneId: 'apex-bulk-trigger-code-sync',
    conceptDefinition:
      'Record-triggered Flows come in two optimization modes: Before-Save (Fast Field Updates) for updating fields on the triggering record itself, and After-Save (Actions and Related Records) for creating/updating other records, sending emails, or running subflows.',
    whyNeeded:
      'Selecting After-Save when you only need to set a field on the triggering record triggers an unnecessary extra database update, re-firing validation rules and triggers.',
    businessUseCase:
      'Automatically defaulting Case Origin or Priority before save (Fast Field Updates) versus creating a follow-up Onboarding Task after a Closed Won Opportunity saves (Actions and Related Records).',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Before-Save Flow runs early',
        explanation:
          'Executes before `before` Apex triggers and before custom validation rules. Changes to `$Record` require zero extra DML.',
        highlight: 'Fast Field Updates',
      },
      {
        stepNumber: 2,
        title: 'After-Save Flow runs post-save',
        explanation:
          'Executes after the record receives its ID (still pre-commit). Can update related records, invoke subflows, and call actions.',
        highlight: 'Related records & actions',
      },
      {
        stepNumber: 3,
        title: 'Async paths run after commit',
        explanation:
          'Scheduled or Asynchronous paths run in separate transactions after commit — required for external HTTP callouts.',
        highlight: 'Post-commit async',
      },
    ],
    realWorldApplication:
      'Auto-assigning defaults, keeping parent/child records synchronized declaratively, and routing SLA escalations with fault paths.',
    behindTheScenes:
      'Salesforce bulkifies Flow interviews automatically when multiple records are updated together, but poor entry criteria or Get Records inside loops can still hit governor limits.',
    limitsAndSecurity:
      'Always define strict Entry Conditions so Flows do not execute unnecessarily on every unrelated field edit. Add Fault Paths to DML elements for resilient error handling.',
    commonMistakes: [
      'Using After-Save to update a field on the triggering `$Record` instead of Before-Save.',
      'Leaving Entry Conditions empty and querying unrelated records inside a Loop element.',
    ],
    bestPractices: [
      'Default to Fast Field Updates (Before-Save) whenever updating only `$Record`.',
      'Always add Fault Paths to Create/Update/Delete elements and log errors cleanly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'When should you choose a Before-Save Record-Triggered Flow?',
        answer:
          'Whenever you only need to update field values on the record that triggered the Flow, because it runs faster with no extra DML or re-save.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Can a Before-Save Flow create a related Task record?',
        answer:
          'No — creating related records requires an After-Save Flow (Actions and Related Records) because the triggering record ID is not assigned yet during Before-Save insert.',
      },
    ],
    handsOnExercise:
      'Classify five automation requirements (defaulting Lead Rating, creating a Welcome Task, calling a Slack webhook, blocking invalid Discount%, updating parent Account Last Activity) into Before-Save Flow, After-Save Flow, Async Path, or Validation Rule.',
    knowledgeCheck: {
      question: 'Which optimization mode runs faster with zero extra DML when updating the triggering record?',
      options: [
        'Actions and Related Records (After-Save)',
        'Fast Field Updates (Before-Save)',
        'Scheduled Path',
      ],
      correctIndex: 1,
      explanation:
        'Before-Save (Fast Field Updates) mutates `$Record` in memory before the save, avoiding an extra DML statement.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_execution.htm',
      ],
    },
  },
];

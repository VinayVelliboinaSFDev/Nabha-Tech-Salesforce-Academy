import type { ModuleOutline } from './curriculum.schema';

// 10 modules x 12 planned lessons = 120-lesson target (honest status tracking per lesson).
export const CURRICULUM_OUTLINES: ReadonlyArray<ModuleOutline> = [
  {
    number: 1,
    slug: 'salesforce-fundamentals',
    title: 'Salesforce Fundamentals',
    summary: 'Multi-tenant architecture, metadata, objects, relationships, and platform basics.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'multi-tenant-architecture-basics', title: 'Multi-Tenant Architecture & Declarative vs Programmatic', level: 'BEGINNER', status: 'AUTHORED' },
      { slug: 'standard-custom-objects-relationships', title: 'Standard vs Custom Objects & Relationships', level: 'BEGINNER', status: 'AUTHORED' },
      { slug: 'fields-formulas-rollups', title: 'Custom Fields, Formulas & Roll-Up Summaries', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'page-layouts-lightning-pages', title: 'Page Layouts, Record Types & Lightning Pages', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'validation-rules-duplicate-rules', title: 'Validation Rules & Duplicate Management', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'reports-dashboards-basics', title: 'Reports, Report Types & Dashboards', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'profiles-permission-sets-intro', title: 'Profiles, Permission Sets & Permission Set Groups', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'sandboxes-release-cycles', title: 'Orgs, Sandboxes & Three Annual Releases', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'lead-to-opportunity-process', title: 'Standard Sales Lifecycle: Lead to Opportunity', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'case-management-service-cloud', title: 'Service Cloud Case Management Basics', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'appexchange-managed-packages', title: 'AppExchange & Managed vs Unmanaged Packages', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'declarative-vs-code-framework', title: 'Decision Framework: Admin Config vs Apex', level: 'INTERMEDIATE', status: 'PLANNED' },
    ],
  },
  {
    number: 2,
    slug: 'apex-development',
    title: 'Apex Development',
    summary: 'Apex language, SOQL/SOSL, DML, triggers, bulkification, testing, and error handling.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'apex-triggers-bulkification-basics', title: 'Apex Triggers & Bulkification Basics', level: 'INTERMEDIATE', status: 'AUTHORED' },
      { slug: 'apex-collections-lists-sets-maps', title: 'Collections: Lists, Sets & Maps in Practice', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'soql-relationships-aggregates', title: 'SOQL Relationship & Aggregate Queries', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'sosl-full-text-search', title: 'SOSL Search & When to Choose It Over SOQL', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'dml-statements-vs-database-methods', title: 'DML Statements vs Database Methods (allOrNone)', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'order-of-execution-deep-dive', title: 'Triggers & Order of Execution Deep Dive', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'trigger-recursion-control', title: 'Trigger Recursion Control Patterns', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'exception-handling-custom-errors', title: 'Exception Handling, Savepoints & Error Logging', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'apex-governor-limits-guide', title: 'Governor Limits & Transaction Budgeting', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'apex-unit-testing-best-practices', title: 'Apex Unit Testing, Test.startTest & Mocking', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'dynamic-apex-schema-describe', title: 'Dynamic Apex, SOQL & Schema Describe', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'apex-security-user-mode', title: 'Enforcing Security in Apex (WITH USER_MODE)', level: 'ADVANCED', status: 'PLANNED' },
    ],
  },
  {
    number: 3,
    slug: 'async-apex',
    title: 'Async Apex',
    summary: 'Batch Apex, Queueable, Future methods, Scheduled Apex, and Transaction Finalizers.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'batch-apex-isolated-transactions', title: 'Batch Apex & Isolated Transaction Scopes', level: 'INTERMEDIATE', status: 'AUTHORED' },
      { slug: 'async-apex-comparison-matrix', title: 'Choosing Future vs Queueable vs Batch vs Scheduled', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'future-methods-limitations', title: '@future Methods & Mixed DML Workarounds', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'queueable-apex-chaining', title: 'Queueable Apex, Non-Primitives & Job Chaining', level: 'INTERMEDIATE', status: 'AUTHORED' },
      { slug: 'transaction-finalizers-retries', title: 'System.Finalizer & Resilient Retry Patterns', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'database-stateful-serialization', title: 'Database.Stateful & Heap Trade-Offs', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'scheduled-apex-cron-expressions', title: 'Scheduled Apex & CRON Expression Design', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'flex-queue-async-limits', title: 'Flex Queue, Holding Limit & Monitoring Jobs', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'callouts-from-async-apex', title: 'HTTP Callouts in Batch & Queueable Apex', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'batch-error-logging-partial-success', title: 'Partial Success & Error Logging in Batch Jobs', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'testing-async-apex', title: 'Testing Batch, Queueable & Scheduled Apex', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'async-design-anti-patterns', title: 'Async Apex Anti-Patterns to Avoid', level: 'ADVANCED', status: 'PLANNED' },
    ],
  },
  {
    number: 4,
    slug: 'lightning-web-components',
    title: 'Lightning Web Components',
    summary: 'Modern LWC reactivity, lifecycle hooks, LDS, Apex wiring, events, and Jest testing.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'lwc-architecture-shadow-dom', title: 'LWC Architecture & Shadow DOM Basics', level: 'BEGINNER', status: 'PLANNED' },
      { slug: 'lwc-reactivity-decorators', title: 'Reactivity, @api, @track & @wire Decorators', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-lifecycle-hooks', title: 'LWC Lifecycle Hooks Deep Dive', level: 'INTERMEDIATE', status: 'AUTHORED' },
      { slug: 'lwc-parent-child-events', title: 'Parent-Child Props & CustomEvent Bubbling', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-lightning-message-service', title: 'Cross-DOM Messaging with LMS', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-lightning-data-service', title: 'Lightning Data Service & uiRecordApi', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-calling-apex-cacheable', title: 'Wired vs Imperative Apex Calls in LWC', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-datatable-inline-edit', title: 'Dynamic Data Tables & Inline Editing', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-reusable-components-slots', title: 'Composable Components, Slots & Mixins', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'lwc-error-handling-toasts', title: 'Error Handling, Loading States & Toasts', level: 'INTERMEDIATE', status: 'PLANNED' },
      { slug: 'lwc-jest-testing', title: 'Unit Testing LWCs with Jest', level: 'ADVANCED', status: 'PLANNED' },
      { slug: 'lwc-performance-accessibility', title: 'LWC Performance & Accessibility Standards', level: 'ADVANCED', status: 'PLANNED' },
    ],
  },
  {
    number: 5,
    slug: 'salesforce-flows-automation',
    title: 'Salesforce Flows & Automation',
    summary: 'Record-triggered, screen, scheduled, and autolaunched Flows with bulkification and fault paths.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'record-triggered-flow-before-vs-after', title: 'Record-Triggered Flows: Before-Save vs. After-Save', level: 'BEGINNER', status: 'AUTHORED' },
      ...Array.from({ length: 11 }, (_, i) => ({
        slug: `flows-topic-${i + 2}`,
        title: `Flow Design & Automation Topic ${i + 2}`,
        level: (i < 3 ? 'BEGINNER' : i < 8 ? 'INTERMEDIATE' : 'ADVANCED') as
          | 'BEGINNER'
          | 'INTERMEDIATE'
          | 'ADVANCED',
        status: 'PLANNED' as const,
      })),
    ],
  },
  {
    number: 6,
    slug: 'salesforce-security',
    title: 'Salesforce Security',
    summary: 'Strictly separated CRUD, FLS, and Record-Level Sharing, plus OWD, roles, and Apex sharing.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'crud-fls-record-sharing-layers', title: 'CRUD vs FLS vs Record-Level Sharing', level: 'INTERMEDIATE', status: 'AUTHORED' },
      ...Array.from({ length: 11 }, (_, i) => ({
        slug: `security-topic-${i + 2}`,
        title: `Salesforce Security Topic ${i + 2}`,
        level: (i < 4 ? 'BEGINNER' : i < 8 ? 'INTERMEDIATE' : 'ADVANCED') as
          | 'BEGINNER'
          | 'INTERMEDIATE'
          | 'ADVANCED',
        status: 'PLANNED' as const,
      })),
    ],
  },
  {
    number: 7,
    slug: 'salesforce-integrations',
    title: 'Salesforce Integrations',
    summary: 'REST/SOAP APIs, OAuth 2.0 flows, Named Credentials, Platform Events, and CDC.',
    targetLessonCount: 12,
    plannedLessons: [
      { slug: 'rest-oauth-integration-basics', title: 'REST Integrations & OAuth 2.0 Flows', level: 'INTERMEDIATE', status: 'AUTHORED' },
      ...Array.from({ length: 11 }, (_, i) => ({
        slug: `integrations-topic-${i + 2}`,
        title: `Salesforce Integration Topic ${i + 2}`,
        level: (i < 3 ? 'BEGINNER' : i < 8 ? 'INTERMEDIATE' : 'ADVANCED') as
          | 'BEGINNER'
          | 'INTERMEDIATE'
          | 'ADVANCED',
        status: 'PLANNED' as const,
      })),
    ],
  },
  {
    number: 8,
    slug: 'data-management-ldv',
    title: 'Data Management & Large Data Volumes',
    summary: 'Bulk API, indexing, selectivity, data skew, skinny tables, and archiving strategies.',
    targetLessonCount: 12,
    plannedLessons: Array.from({ length: 12 }, (_, i) => ({
      slug: `ldv-topic-${i + 1}`,
      title: `Data Management & LDV Topic ${i + 1}`,
      level: i < 3 ? 'BEGINNER' : i < 8 ? 'INTERMEDIATE' : 'ADVANCED',
      status: 'PLANNED' as const,
    })),
  },
  {
    number: 9,
    slug: 'salesforce-architecture',
    title: 'Salesforce Architecture',
    summary: 'Enterprise trigger frameworks, transaction boundaries, multi-org strategy, and scalability.',
    targetLessonCount: 12,
    plannedLessons: Array.from({ length: 12 }, (_, i) => ({
      slug: `architecture-topic-${i + 1}`,
      title: `Salesforce Architecture Topic ${i + 1}`,
      level: i < 4 ? 'INTERMEDIATE' : 'ADVANCED',
      status: 'PLANNED' as const,
    })),
  },
  {
    number: 10,
    slug: 'devops-advanced-salesforce',
    title: 'Salesforce DevOps & Advanced Salesforce',
    summary: 'Source-driven SFDX workflows, CI/CD, sandboxes, testing gates, and release governance.',
    targetLessonCount: 12,
    plannedLessons: Array.from({ length: 12 }, (_, i) => ({
      slug: `devops-topic-${i + 1}`,
      title: `Salesforce DevOps Topic ${i + 1}`,
      level: i < 4 ? 'INTERMEDIATE' : 'ADVANCED',
      status: 'PLANNED' as const,
    })),
  },
];

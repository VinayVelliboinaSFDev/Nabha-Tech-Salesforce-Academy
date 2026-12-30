import { APEX_AND_TRIGGERS_QUESTIONS } from './questions-apex-triggers';
import { ASYNC_AND_LWC_QUESTIONS } from './questions-async-lwc';
import { FLOWS_AND_SECURITY_QUESTIONS } from './questions-flows-security';
import { INTEGRATIONS_AND_DATA_QUESTIONS } from './questions-integrations-data';
import { ARCH_AND_DEVOPS_QUESTIONS } from './questions-arch-devops';

export type InterviewCategory =
  | 'Apex'
  | 'Triggers'
  | 'Async Apex'
  | 'LWC'
  | 'Flows'
  | 'Security'
  | 'Integrations'
  | 'Data'
  | 'Architecture'
  | 'DevOps';

export type InterviewDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  question: string;
  answer: string;
  projectContext: string;
  rubricPoints: string[];
  tags: string[];
}

export const INTERVIEW_CATEGORIES: ReadonlyArray<InterviewCategory> = [
  'Apex',
  'Triggers',
  'Async Apex',
  'LWC',
  'Flows',
  'Security',
  'Integrations',
  'Data',
  'Architecture',
  'DevOps',
];

export const INTERVIEW_TARGET_COUNT = 300;

/**
 * Complete Salesforce Interview Question Bank (300 unique questions:
 * 30 per category across all 10 required domains).
 */
export const INTERVIEW_QUESTION_BANK: ReadonlyArray<InterviewQuestion> = [
  // === APEX (5) ===
  {
    id: 'apex-001',
    category: 'Apex',
    difficulty: 'BEGINNER',
    question: 'What are Salesforce Governor Limits and why do they exist?',
    answer:
      'Governor limits are runtime limits enforced per transaction by Salesforce (such as 100 SOQL queries, 150 DML statements, 10,000 ms synchronous CPU time, and 6 MB synchronous heap). They prevent any single tenant from monopolizing shared compute, memory, or database resources in a multi-tenant platform.',
    projectContext:
      'In a sales ops org processing 200 Opportunities via Data Loader, placing a SOQL query inside a `for` loop immediately hits the 100-query LimitException and rolls back the entire batch.',
    rubricPoints: [
      'Names multi-tenancy as the core reason',
      'Cites at least two synchronous limits accurately (e.g., 100 SOQL, 150 DML)',
      'Mentions per-transaction enforcement and rollback behavior',
    ],
    tags: ['governor-limits', 'multi-tenant', 'fundamentals'],
  },
  {
    id: 'apex-002',
    category: 'Apex',
    difficulty: 'BEGINNER',
    question: 'What is the difference between a List, Set, and Map in Apex?',
    answer:
      'A `List` is an ordered collection that allows duplicates and index access. A `Set` is an unordered collection of unique elements (ideal for collecting record IDs). A `Map<K, V>` stores unique keys mapped to values for O(1) lookups—essential for bulkifying triggers and relating parent/child records without nested loops.',
    projectContext:
      'Before querying Accounts related to 200 Contacts, collect `AccountId` values in a `Set<Id>`, execute one SOQL query into a `Map<Id, Account>`, and look up each parent inside the loop.',
    rubricPoints: [
      'Distinguishes ordering and uniqueness across all three',
      'Explains why `Set<Id>` + `Map<Id, SObject>` supports bulkification',
    ],
    tags: ['collections', 'bulkification'],
  },
  {
    id: 'apex-003',
    category: 'Apex',
    difficulty: 'INTERMEDIATE',
    question: 'When should you use `Database.insert(list, false)` instead of `insert list`?',
    answer:
      'Standalone DML (`insert list`) is all-or-nothing: a single failing record throws `DmlException` and rolls back every record in the list. `Database.insert(list, false)` allows partial success and returns `Database.SaveResult[]`, letting you inspect each row with `isSuccess()` and `getErrors()` to log failures while committing valid records.',
    projectContext:
      'In a nightly ERP Account sync, partial success ensures 198 valid Accounts update even if 2 records fail a validation rule, while errors are written to an Integration_Log__c object.',
    rubricPoints: [
      'Explains all-or-nothing vs. partial success',
      'Mentions `Database.SaveResult` and `getErrors()`',
      'Gives a concrete integration or batch logging scenario',
    ],
    tags: ['dml', 'error-handling'],
  },
  {
    id: 'apex-004',
    category: 'Apex',
    difficulty: 'INTERMEDIATE',
    question: 'What does `with sharing`, `without sharing`, and `inherited sharing` mean on an Apex class?',
    answer:
      '`with sharing` enforces the running user’s record-level sharing rules (OWD, sharing rules, role hierarchy). `without sharing` bypasses record-level sharing (still enforces nothing about CRUD/FLS unless you check explicitly). `inherited sharing` adopts the sharing mode of the calling class and defaults to `with sharing` when invoked directly as an entry point.',
    projectContext:
      'Reusable selector or service classes use `inherited sharing` so they stay secure when called from LWC controllers yet work cleanly when invoked by a controlled `without sharing` system utility.',
    rubricPoints: [
      'Separates record-level sharing from CRUD/FLS',
      'Explains `inherited sharing` default behavior as an entry point',
    ],
    tags: ['sharing', 'security', 'apex-classes'],
  },
  {
    id: 'apex-005',
    category: 'Apex',
    difficulty: 'ADVANCED',
    question: 'How does `WITH USER_MODE` differ from `WITH SECURITY_ENFORCED` in SOQL?',
    answer:
      '`WITH SECURITY_ENFORCED` throws a `QueryException` on the first inaccessible field or object and cannot be inspected for all violations at once. `WITH USER_MODE` (GA in API v56+) enforces object CRUD, FLS, AND record-level sharing consistently across SOQL and DML (`insert as user`), and surfaces all field-level errors via `getQueryException` / `Security.stripInaccessible` alternatives.',
    projectContext:
      'Modern service layers in enterprise orgs prefer `WITH USER_MODE` and `as user` DML so sharing, CRUD, and FLS are enforced in one consistent idiom.',
    rubricPoints: [
      'Notes sharing enforcement in `WITH USER_MODE`',
      'Explains error reporting differences',
      'Mentions `as user` DML pairing',
    ],
    tags: ['soql', 'user-mode', 'security'],
  },

  // === TRIGGERS (5) ===
  {
    id: 'trg-001',
    category: 'Triggers',
    difficulty: 'BEGINNER',
    question: 'When should you use a `before` trigger vs. an `after` trigger?',
    answer:
      'Use `before` triggers to validate data or update field values on the same record being saved without an extra DML call (`Trigger.new` is writable). Use `after` triggers when you need the system-generated `Id` (on insert), need to update/insert related records, or need read-only access to committed system fields.',
    projectContext:
      'Defaulting `CloseDate` or normalizing phone numbers belongs in `before insert/update`; creating an onboarding `Task` or updating the parent `Account.Last_Won_Date__c` belongs in `after insert/update`.',
    rubricPoints: [
      'Notes no extra DML needed in `before` triggers',
      'Explains `Id` availability and related-record updates in `after` triggers',
    ],
    tags: ['triggers', 'before-after'],
  },
  {
    id: 'trg-002',
    category: 'Triggers',
    difficulty: 'BEGINNER',
    question: 'Why are `Trigger.old` and `Trigger.oldMap` null in `before insert`?',
    answer:
      'Because the records do not yet exist in the database during an insert operation, there is no prior version to populate `Trigger.old` or `Trigger.oldMap`. On `before insert`, record `Id` values in `Trigger.new` are also null until after the initial save step before `after insert`.',
    projectContext:
      'In a shared handler comparing old vs. new status values, guard the comparison with `Trigger.oldMap != null` or separate `beforeInsert` and `beforeUpdate` handler methods.',
    rubricPoints: [
      'Explains records do not exist prior to insert',
      'Mentions `Id` is null in `before insert`',
    ],
    tags: ['trigger-context', 'fundamentals'],
  },
  {
    id: 'trg-003',
    category: 'Triggers',
    difficulty: 'INTERMEDIATE',
    question: 'How do you prevent trigger recursion safely for bulk loads of 200+ records?',
    answer:
      'Do NOT use a single static `Boolean hasRun = true` flag alone—when Data Loader inserts 400 records, Salesforce splits them into chunks of 200 within the same transaction, so the second chunk would be skipped. Instead, track processed `Set<Id>` per event context or compare old/new field values so only genuinely changed records are processed.',
    projectContext:
      'A `static Set<Id> processedAccountIds` prevents infinite parent-child rollup loops while still allowing records in chunk 2 (records 201–400) to execute normally.',
    rubricPoints: [
      'Explains why a static boolean breaks on batches > 200',
      'Recommends `Set<Id>` and/or value-change guards',
    ],
    tags: ['recursion', 'bulkification', 'data-loader'],
  },
  {
    id: 'trg-004',
    category: 'Triggers',
    difficulty: 'INTERMEDIATE',
    question: 'What is the Salesforce Order of Execution for a save operation (high level)?',
    answer:
      'Load original record → apply new values → system validation → before record-triggered Flows → before triggers → custom/system validation → duplicate rules → save to DB (not committed) → after triggers → assignment/auto-response/workflow/process builder/after Flows → rollup summaries → grandparent rollups → criteria-based sharing → DB commit → post-commit email/async jobs.',
    projectContext:
      'Knowing that workflow field updates re-fire `before` and `after` triggers (one more time) explains unexpected CPU spikes and duplicate audit log entries during migration.',
    rubricPoints: [
      'Orders before triggers, validation, save, after triggers, and commit correctly',
      'Notes record-triggered Flow timing relative to Apex triggers',
    ],
    tags: ['order-of-execution', 'flows', 'triggers'],
  },
  {
    id: 'trg-005',
    category: 'Triggers',
    difficulty: 'ADVANCED',
    question: 'Why should an object ideally have only one Apex trigger with a handler framework?',
    answer:
      'Salesforce does not guarantee execution order across multiple triggers on the same object. Consolidating into one trigger per object that delegates to a handler/domain class ensures deterministic execution order, centralized bypass controls (e.g., via Custom Metadata for data loads), cleaner unit testing, and elimination of redundant SOQL queries.',
    projectContext:
      'During a legacy CRM migration, a Custom Metadata-driven Trigger Bypass flag lets the integration user skip non-critical email/task handlers without editing Apex code.',
    rubricPoints: [
      'States execution order is not guaranteed across multiple triggers',
      'Mentions bypass switch and testability benefits',
    ],
    tags: ['trigger-framework', 'architecture'],
  },

  // === ASYNC APEX (5) ===
  {
    id: 'async-001',
    category: 'Async Apex',
    difficulty: 'BEGINNER',
    question: 'When would you choose Queueable Apex over a `@future` method?',
    answer:
      'Queueable Apex supports non-primitive parameter types (SObjects, custom classes), returns a job `Id` for tracking, allows chaining one Queueable job to another, and works with `System.Finalizer` for failure recovery. `@future` only accepts primitives or collections of primitives and cannot be chained.',
    projectContext:
      'Passing a list of `Case` wrapper DTOs to an external ticketing API callout works cleanly with Queueable + `Database.AllowsCallouts` + `Finalizer` retry logging.',
    rubricPoints: [
      'Mentions non-primitive types and job ID',
      'Mentions chaining and Finalizers',
    ],
    tags: ['queueable', 'future', 'async'],
  },
  {
    id: 'async-002',
    category: 'Async Apex',
    difficulty: 'INTERMEDIATE',
    question: 'How do governor limits behave inside Batch Apex?',
    answer:
      'Each execution of `start()`, each `execute()` chunk, and `finish()` runs in its **own separate transaction** with fresh asynchronous governor limits (e.g., 200 SOQL queries, 150 DML statements, 60,000 ms CPU time, 12 MB heap). State is not preserved across chunks unless the class implements `Database.Stateful`.',
    projectContext:
      'Processing 50,000 `Invoice__c` records with batch size 200 executes 250 independent transactions, so one bad chunk does not exhaust the SOQL limit for subsequent chunks.',
    rubricPoints: [
      'Explicitly states limits reset per `execute()` chunk',
      'Mentions `Database.Stateful` for cross-chunk counters',
      'Contrasts async limits (e.g., 200 SOQL, 12 MB heap, 60s CPU) with sync',
    ],
    tags: ['batch-apex', 'governor-limits', 'transactions'],
  },
  {
    id: 'async-003',
    category: 'Async Apex',
    difficulty: 'INTERMEDIATE',
    question: 'What is `Database.Stateful` and what is its trade-off?',
    answer:
      '`Database.Stateful` preserves instance member variable values across `start()`, all `execute()` calls, and `finish()` in a Batch class (static variables are never preserved). The trade-off is extra serialization overhead and slower batch execution if large collections are stored in instance state.',
    projectContext:
      'Keep only lightweight counters (`Integer successCount = 0; Integer failedCount = 0;`) in stateful fields and write detailed row errors to a custom log object inside each `execute()` chunk.',
    rubricPoints: [
      'Distinguishes instance vs. static variables',
      'Identifies serialization/performance/heap trade-off',
    ],
    tags: ['batch-apex', 'stateful'],
  },
  {
    id: 'async-004',
    category: 'Async Apex',
    difficulty: 'ADVANCED',
    question: 'How do Transaction Finalizers improve Queueable Apex reliability?',
    answer:
      'Implementing the `Finalizer` interface and calling `System.attachFinalizer(this)` inside a Queueable lets a separate recovery transaction run immediately after the parent Queueable succeeds or throws an **unhandled** exception (even `LimitException`). You can inspect `FinalizerContext.getResult()` and `getException()` to log failures or enqueue a retry.',
    projectContext:
      'If a payment-gateway Queueable times out or hits a CPU limit, the Finalizer updates the `Payment__c` status to `Needs Retry` and sends a Platform Event alert.',
    rubricPoints: [
      'Notes Finalizer runs in its own transaction',
      'Mentions handling unhandled exceptions / `FinalizerContext`',
    ],
    tags: ['finalizer', 'queueable', 'resilience'],
  },
  {
    id: 'async-005',
    category: 'Async Apex',
    difficulty: 'ADVANCED',
    question: 'What are the limits around `Database.QueryLocator` vs. `Iterable` in Batch Apex `start()`?',
    answer:
      '`Database.QueryLocator` can return up to **50 million** records and bypasses the standard 50,000-row SOQL limit. An `Iterable` allows custom filtering or non-SOQL data sources (e.g., callouts), but any SOQL executed inside it still respects the standard transaction row limit (50,000 rows).',
    projectContext:
      'Use `QueryLocator` for nightly archiving across millions of `Task` or custom audit records; use `Iterable` only when records come from an external payload or complex in-memory synthesis.',
    rubricPoints: [
      'States 50 million record limit for `QueryLocator`',
      'Explains when `Iterable` is appropriate and its row-limit caveat',
    ],
    tags: ['batch-apex', 'ldv', 'querylocator'],
  },

  // === LWC (5) ===
  {
    id: 'lwc-001',
    category: 'LWC',
    difficulty: 'BEGINNER',
    question: 'Explain the purpose of `@api`, `@wire`, and reactive properties in LWC.',
    answer:
      '`@api` marks a public property or method exposed to parent components or Lightning App Builder. `@wire` connects a component to Salesforce data (Lightning Data Service or cacheable Apex) reactively and automatically refreshes when `$param` changes. All primitive fields in modern LWC are reactive by default; `@track` is only needed for deep mutation inside objects or arrays.',
    projectContext:
      'An Account health card receives `@api recordId` from the record page and uses `@wire(getRecord, { recordId: \'$recordId\', fields })` to display live KPIs with automatic caching.',
    rubricPoints: [
      'Correctly explains `@api` and `@wire`',
      'Clarifies modern default reactivity vs. `@track` for deep mutations',
    ],
    tags: ['lwc', 'decorators', 'reactivity'],
  },
  {
    id: 'lwc-002',
    category: 'LWC',
    difficulty: 'BEGINNER',
    question: 'How do parent and child components communicate in LWC?',
    answer:
      'Parent → Child uses public `@api` properties or calling `@api` methods on the child element. Child → Parent dispatches a standard DOM `CustomEvent` (with optional `detail` payload) that the parent listens to via `on<eventname>`. For unrelated components on the same page, use Lightning Message Service (LMS).',
    projectContext:
      'A `filterBar` child dispatches `new CustomEvent(\'filterchange\', { detail: filters })`, and the parent `dealDashboard` updates the table query parameters.',
    rubricPoints: [
      'Covers Parent→Child (`@api`), Child→Parent (`CustomEvent`)',
      'Mentions LMS for sibling/unrelated components',
    ],
    tags: ['lwc', 'events', 'lms'],
  },
  {
    id: 'lwc-003',
    category: 'LWC',
    difficulty: 'INTERMEDIATE',
    question: 'When should you call Apex imperatively instead of using `@wire`?',
    answer:
      'Use `@wire` for read-only, cacheable data loaded automatically when inputs change. Use imperative Apex when the call must run in response to a specific user action (button click), when performing DML (non-cacheable methods), or when you need fine-grained control over promise timing and chaining.',
    projectContext:
      'A “Submit for Approval” button invokes an imperative Apex method that validates line items, inserts an approval record, and then calls `notifyRecordUpdateAvailable` to refresh LDS cache.',
    rubricPoints: [
      'States `@wire` requires `@AuraEnabled(cacheable=true)`',
      'Explains imperative calls for DML and explicit user triggers',
    ],
    tags: ['lwc', 'apex', 'wire-vs-imperative'],
  },
  {
    id: 'lwc-004',
    category: 'LWC',
    difficulty: 'INTERMEDIATE',
    question: 'What is the LWC component lifecycle hook order?',
    answer:
      '`constructor()` → `connectedCallback()` (inserted into DOM, parent-to-child) → `renderedCallback()` (after every render; guard one-time logic) → `disconnectedCallback()` (removed from DOM, cleanup listeners) → `errorCallback(error, stack)` (error boundary for descendants).',
    projectContext:
      'Subscribe to an LMS channel in `connectedCallback()` and always unsubscribe in `disconnectedCallback()` to prevent memory leaks on Lightning console tabs.',
    rubricPoints: [
      'Orders hooks accurately',
      'Notes cleanup in `disconnectedCallback` and guarding `renderedCallback`',
    ],
    tags: ['lwc', 'lifecycle'],
  },
  {
    id: 'lwc-005',
    category: 'LWC',
    difficulty: 'ADVANCED',
    question: 'How does Shadow DOM affect styling and querying in LWC?',
    answer:
      'LWC encapsulates each component’s template in Shadow DOM so CSS selectors and `document.querySelector` cannot leak across component boundaries. Use `this.template.querySelector` for internal elements, CSS Custom Properties (`--lwc-*` / `--sds-c-*`) to theme child components safely, and SLDS styling hooks instead of overriding internal DOM markup.',
    projectContext:
      'To customize button brand colors inside a managed Lightning base component, expose SLDS styling hooks rather than brittle global stylesheet overrides.',
    rubricPoints: [
      'Explains encapsulation and `this.template.querySelector`',
      'Recommends CSS custom properties / styling hooks',
    ],
    tags: ['lwc', 'shadow-dom', 'css'],
  },

  // === FLOWS (5) ===
  {
    id: 'flow-001',
    category: 'Flows',
    difficulty: 'BEGINNER',
    question: 'When should you choose a Before-Save (Fast Field Updates) Flow vs. an After-Save Flow?',
    answer:
      'Before-Save Flows run before the database save and update fields directly on the triggering record up to 10x faster with no extra DML. After-Save Flows (Actions and Related Records) run after the save and are required to create/update related records, send emails, call subflows, or invoke Apex/external actions.',
    projectContext:
      'Setting `Account.Tier__c` based on `AnnualRevenue` belongs in Fast Field Updates; creating a follow-up `Task` for the owner belongs in After-Save.',
    rubricPoints: [
      'Correctly explains performance and DML difference',
      'Gives accurate examples for each type',
    ],
    tags: ['flows', 'record-triggered'],
  },
  {
    id: 'flow-002',
    category: 'Flows',
    difficulty: 'BEGINNER',
    question: 'Why must you avoid Get Records or DML elements inside a Flow Loop?',
    answer:
      'Just like Apex, Flow interviews share per-transaction governor limits (100 SOQL queries, 150 DML statements, 2,000 executed elements per interview). Placing Get/Create/Update/Delete elements inside a Loop hits limits quickly. Instead, assign updated records to a collection variable inside the loop and perform a single bulk DML element after the loop.',
    projectContext:
      'When closing all open Tasks on a Closed Won Opportunity, loop to set `Status = Completed`, add each to a `tasksToUpdate` collection, and run one `Update Records` outside the loop.',
    rubricPoints: [
      'Connects Flow loops to SOQL/DML governor limits',
      'Describes collection variable pattern outside the loop',
    ],
    tags: ['flows', 'bulkification', 'governor-limits'],
  },
  {
    id: 'flow-003',
    category: 'Flows',
    difficulty: 'INTERMEDIATE',
    question: 'How do Fault Paths work in Salesforce Flows?',
    answer:
      'A Fault Path connects off DML, Get Records, or Action elements to handle runtime exceptions instead of showing an unhandled flow error screen to the user. In Screen Flows you can display a friendly message; in Record-Triggered Flows you can log the `$Flow.FaultMessage` to a custom error object or send an alert.',
    projectContext:
      'If a Screen Flow tries to update a locked record during an approval process, the Fault Path shows the user which approval step is blocking the edit and logs `$Flow.CurrentRecord`.',
    rubricPoints: [
      'Explains capturing `$Flow.FaultMessage`',
      'Differentiates Screen Flow UX vs. background logging',
    ],
    tags: ['flows', 'fault-paths', 'error-handling'],
  },
  {
    id: 'flow-004',
    category: 'Flows',
    difficulty: 'INTERMEDIATE',
    question: 'When should you build automation in Flow vs. Apex?',
    answer:
      'Start with Flow for declarative record updates, simple approvals, guided Screen Flows, and admin-maintainable logic. Move to Apex when you have complex data structures (maps/sets/recursion control), high-volume performance-sensitive processing, intricate callout orchestration, or requirements that need full CI/CD code-level unit testing.',
    projectContext:
      'In a hybrid org, admins manage lead routing rules in Flow while developers maintain an invocable Apex service for complex deduplication across 500k Accounts.',
    rubricPoints: [
      'Articulates declarative-first pragmatism with clear Apex triggers/criteria',
      'Mentions maintainability, bulk performance, and testing',
    ],
    tags: ['flows', 'apex', 'decision-framework'],
  },
  {
    id: 'flow-005',
    category: 'Flows',
    difficulty: 'ADVANCED',
    question: 'What is the significance of Scheduled Paths in Record-Triggered Flows?',
    answer:
      'Scheduled Paths execute asynchronous actions relative to record save time or a date/time field (e.g., 2 hours after Case creation, or 1 day before Contract expiration). Each Scheduled Path runs in its own separate async transaction, avoiding synchronous CPU limits and enabling callouts that cannot run synchronously after DML.',
    projectContext:
      'To send an order confirmation payload to an external fulfillment REST API without blocking the user save, configure an asynchronous path on an After-Save Record-Triggered Flow.',
    rubricPoints: [
      'Notes separate transaction / async execution',
      'Highlights ability to run external HTTP callouts',
    ],
    tags: ['flows', 'async', 'callouts'],
  },

  // === SECURITY (5) ===
  {
    id: 'sec-001',
    category: 'Security',
    difficulty: 'BEGINNER',
    question: 'Explain the three distinct layers of Salesforce data access security.',
    answer:
      '1) **Object-level (CRUD):** Can the user Create/Read/Edit/Delete the object (Profiles & Permission Sets)? 2) **Field-level (FLS):** Which fields on that object can they view or edit? 3) **Record-level (Sharing):** Which specific rows can they see/edit (OWD, Role Hierarchy, Sharing Rules, Manual Sharing, Apex Managed Sharing)? All three are evaluated independently.',
    projectContext:
      'A Sales Rep can have Read/Edit on `Opportunity` (CRUD) and see `Discount__c` (FLS), yet still be blocked from viewing a peer’s Opportunity if OWD is Private and no Sharing Rule grants access.',
    rubricPoints: [
      'Clearly separates CRUD, FLS, and Record-Level Sharing',
      'Names mechanisms for each layer',
    ],
    tags: ['crud', 'fls', 'sharing', 'fundamentals'],
  },
  {
    id: 'sec-002',
    category: 'Security',
    difficulty: 'BEGINNER',
    question: 'What is the difference between a Profile and a Permission Set (and Permission Set Groups)?',
    answer:
      'Every user has **exactly one** Profile defining baseline permissions (login hours, IP ranges, defaults). Permission Sets are additive layers granting extra CRUD, FLS, app, or Apex access to specific users without cloning Profiles. Permission Set Groups bundle multiple Permission Sets for job personas and support Muting Permission Sets.',
    projectContext:
      'Instead of maintaining 40 nearly identical Sales Profiles, keep 1 minimal Sales base Profile and compose access using persona Permission Set Groups.',
    rubricPoints: [
      'Notes 1 Profile vs. multiple additive Permission Sets',
      'Mentions Permission Set Groups and Muting',
    ],
    tags: ['profiles', 'permission-sets', 'rbac'],
  },
  {
    id: 'sec-003',
    category: 'Security',
    difficulty: 'INTERMEDIATE',
    question: 'How does Organization-Wide Default (OWD) interact with Sharing Rules and Role Hierarchy?',
    answer:
      'OWD establishes the **most restrictive** baseline access for every record. Role Hierarchy, Sharing Rules, Manual Sharing, Teams, and Apex Sharing can only **open up** (grant additional) access—they can never revoke access already granted by OWD.',
    projectContext:
      'If `Account` OWD is `Public Read/Write`, you cannot use a Sharing Rule to hide a VIP Account from junior reps; you must lower OWD to `Private` first and share outward.',
    rubricPoints: [
      'States OWD is the restrictive baseline',
      'States sharing mechanisms are strictly additive',
    ],
    tags: ['owd', 'sharing-rules', 'role-hierarchy'],
  },
  {
    id: 'sec-004',
    category: 'Security',
    difficulty: 'INTERMEDIATE',
    question: 'How do you prevent SOQL injection in dynamic Apex queries?',
    answer:
      'Prefer static SOQL with bind variables (`:myVar`) whenever possible. When dynamic `Database.query()` is genuinely required, use bind variables inside `Database.queryWithBinds()`, validate allowlisted field/object names against `Schema.getGlobalDescribe()`, and apply `String.escapeSingleQuotes()` for any dynamic string literal.',
    projectContext:
      'In a searchable LWC Account directory where users choose sort fields, map the user’s sort key through a strict `Set<String>` allowlist before concatenating `ORDER BY`.',
    rubricPoints: [
      'Prefers bind variables / `Database.queryWithBinds`',
      'Mentions allowlisting identifiers and `escapeSingleQuotes`',
    ],
    tags: ['soql-injection', 'appsec', 'apex'],
  },
  {
    id: 'sec-005',
    category: 'Security',
    difficulty: 'ADVANCED',
    question: 'When would you use Apex Managed Sharing vs. Manual Sharing?',
    answer:
      'Manual Sharing rows (`RowCause = Manual`) are wiped out whenever record ownership changes. Apex Managed Sharing uses a custom Sharing Reason (`__c`) on a custom object’s `__Share` table, persists across ownership transfers, and supports dynamic programmatic sharing rules that standard criteria/owner rules cannot express.',
    projectContext:
      'When a `Project__c` assigns external partner consultants from a junction object `Project_Member__c`, Apex Managed Sharing creates and cleans up `Project__Share` rows automatically.',
    rubricPoints: [
      'Notes custom sharing reason persistence on owner change',
      'Clarifies custom objects support custom Apex sharing reasons',
    ],
    tags: ['apex-managed-sharing', 'security', 'enterprise'],
  },

  // === INTEGRATIONS (5) ===
  {
    id: 'int-001',
    category: 'Integrations',
    difficulty: 'BEGINNER',
    question: 'What is the purpose of Named Credentials and External Credentials in Salesforce?',
    answer:
      'Named Credentials store the base URL/endpoint and bind to an External Credential that manages authentication (OAuth 2.0, API keys, JWT). Apex code references `callout:My_Named_Credential/path`, eliminating hardcoded endpoints and credentials in source code and simplifying sandbox-to-production deployments.',
    projectContext:
      'A Stripe or ERP integration uses separate sandbox/production endpoints in each org’s Named Credential without changing a single line of Apex.',
    rubricPoints: [
      'Separates endpoint config from Apex code',
      'Mentions credential rotation and environment portability',
    ],
    tags: ['named-credentials', 'callouts', 'security'],
  },
  {
    id: 'int-002',
    category: 'Integrations',
    difficulty: 'BEGINNER',
    question: 'Why do you get `System.CalloutException: You have uncommitted work pending`?',
    answer:
      'Salesforce forbids making an HTTP callout in the same transaction **after** uncommitted DML has occurred, because holding open database row locks while waiting for a slow external HTTP response degrades platform concurrency. Always execute callouts before DML, or move the callout into an async transaction (Queueable / Platform Event / Scheduled Flow path).',
    projectContext:
      'In a checkout Apex service, call the payment gateway first, then insert the `Payment__c` record and log any response errors in a single transaction.',
    rubricPoints: [
      'Explains DB lock contention rationale',
      'Gives both fixes: callout before DML or async separation',
    ],
    tags: ['callouts', 'dml', 'transactions'],
  },
  {
    id: 'int-003',
    category: 'Integrations',
    difficulty: 'INTERMEDIATE',
    question: 'Compare OAuth 2.0 Web Server Flow vs. Client Credentials Flow in Salesforce.',
    answer:
      'Web Server Flow (with PKCE `S256`) is for interactive user-facing web apps where a real user signs in and authorizes least-privilege scopes on their behalf. Client Credentials Flow is for server-to-server headless integrations with no interactive user, authenticating using a Consumer Key/Secret bound to a dedicated integration user.',
    projectContext:
      'An academy portal connecting a learner’s personal Developer Edition org uses Web Server Flow + PKCE; a nightly warehouse ETL daemon uses Client Credentials or JWT Bearer Flow.',
    rubricPoints: [
      'Distinguishes user-interactive vs. server-to-server',
      'Mentions PKCE for Web Server Flow',
    ],
    tags: ['oauth', 'pkce', 'authentication'],
  },
  {
    id: 'int-004',
    category: 'Integrations',
    difficulty: 'INTERMEDIATE',
    question: 'When should you use Platform Events vs. REST callouts?',
    answer:
      'REST callouts are synchronous, point-to-point request/response integrations where Salesforce needs an immediate answer (e.g., validating a tax ID). Platform Events provide asynchronous, decoupled publish/subscribe messaging where multiple internal or external subscribers react independently—reducing tight coupling and improving resilience.',
    projectContext:
      'Publishing `Order_Confirmed__e` lets ERP fulfillment, analytics, and customer notification systems consume the event at their own pace without slowing down the sales rep’s Save.',
    rubricPoints: [
      'Contrasts sync point-to-point vs. async pub/sub',
      'Mentions decoupling and multiple subscribers',
    ],
    tags: ['platform-events', 'event-driven', 'rest'],
  },
  {
    id: 'int-005',
    category: 'Integrations',
    difficulty: 'ADVANCED',
    question: 'How does the Composite REST API reduce API call consumption?',
    answer:
      'The Composite API bundles up to 25 dependent REST subrequests into a single HTTP call, allowing later subrequests to reference IDs/fields returned by earlier ones (e.g., create an Account, then create a Contact referencing `@{refAccount.id}`). This counts as one API call against daily limits and supports `allOrNone` rollback.',
    projectContext:
      'A mobile app syncing an offline Account + 3 Contacts + 1 Opportunity uses a single Composite request instead of 5 separate round-trips over cellular networks.',
    rubricPoints: [
      'Notes batching up to 25 subrequests',
      'Mentions reference IDs and `allOrNone` atomicity',
    ],
    tags: ['composite-api', 'rest', 'limits'],
  },

  // === DATA (5) ===
  {
    id: 'data-001',
    category: 'Data',
    difficulty: 'BEGINNER',
    question: 'Compare Lookup vs. Master-Detail relationships in Salesforce.',
    answer:
      'Master-Detail tightly couples child to parent: child inherits parent sharing/security, owner field is removed on child, deleting the parent cascade-deletes children, and **Roll-Up Summary fields** are natively supported. Lookup is loosely coupled: child can be optional, has its own owner/sharing, and deleting parent clears the lookup (or blocks deletion) without native roll-ups.',
    projectContext:
      '`Invoice__c` → `Invoice_Line__c` is typically Master-Detail so totals roll up automatically and line items inherit invoice access.',
    rubricPoints: [
      'Covers ownership/sharing inheritance, cascade delete, and roll-up summaries',
      'Mentions child-level requirement / optionality',
    ],
    tags: ['data-model', 'relationships'],
  },
  {
    id: 'data-002',
    category: 'Data',
    difficulty: 'BEGINNER',
    question: 'What is an External ID field and why is it critical for data migrations?',
    answer:
      'An External ID marks a custom field (Text, Number, Email, or Auto Number) as a unique/indexed identifier from an external system. It enables idempotent `upsert` operations via Data Loader or APIs—matching existing records automatically without exporting/mapping Salesforce 18-character IDs first.',
    projectContext:
      'Re-running a migration script using `SAP_Customer_Id__c` as the External ID updates changed customers cleanly instead of creating duplicate Accounts.',
    rubricPoints: [
      'Explains idempotent `upsert` matching',
      'Notes that External ID fields are automatically indexed',
    ],
    tags: ['external-id', 'migration', 'upsert'],
  },
  {
    id: 'data-003',
    category: 'Data',
    difficulty: 'INTERMEDIATE',
    question: 'What is SOQL selectivity and why does it matter for Large Data Volumes (LDV)?',
    answer:
      'A selective query filters on indexed fields (`Id`, `Name`, `OwnerId`, `CreatedDate`, `SystemModstamp`, Lookups, External IDs, or Custom Indexes) returning a small fraction of rows below Salesforce’s optimizer threshold (typically <10% for first 1M rows). Non-selective queries trigger full table scans and can fail with `Non-selective query against large object type`.',
    projectContext:
      'Adding a leading wildcard (`LIKE \'%acme%\'`) or filtering on `!=` makes a query non-selective on a 5M-row `Case` table; use indexed exact/prefix filters instead.',
    rubricPoints: [
      'Names standard indexed fields and threshold concept',
      'Identifies anti-patterns like leading wildcards or negative operators',
    ],
    tags: ['ldv', 'query-plan', 'indexing'],
  },
  {
    id: 'data-004',
    category: 'Data',
    difficulty: 'INTERMEDIATE',
    question: 'What is data skew and how do you mitigate it?',
    answer:
      'Data skew happens when too many child records (>10,000) point to a single parent Account (Account skew), are owned by one user (Ownership skew), or belong to a lookup target (Lookup skew). It causes severe record-locking (`UNABLE_TO_LOCK_ROW`), slow sharing recalculations, and failed parallel loads.',
    projectContext:
      'Break a single “Unassigned Leads” bucket Account into multiple regional queues or distribute ownership across placeholder users in a flat role.',
    rubricPoints: [
      'Names Account, Ownership, and Lookup skew',
      'Mentions `UNABLE_TO_LOCK_ROW` and sharing recalc impact',
    ],
    tags: ['data-skew', 'ldv', 'performance'],
  },
  {
    id: 'data-005',
    category: 'Data',
    difficulty: 'ADVANCED',
    question: 'When should you use Big Objects vs. External Objects vs. custom archiving?',
    answer:
      'Use **Big Objects** to store billions of historical/audit records directly in Salesforce with low storage cost (queried via composite primary key or Async SOQL). Use **External Objects** (Salesforce Connect) when the source of truth stays outside Salesforce and needs real-time OData/virtual access without copying data.',
    projectContext:
      'Keeping 10 years of clickstream/audit logs in a Big Object preserves regulatory retention without blowing up core transactional storage.',
    rubricPoints: [
      'Distinguishes stored historical scale (Big Objects) vs. virtualized live access (External Objects)',
      'Mentions indexing / query constraints',
    ],
    tags: ['big-objects', 'external-objects', 'archiving'],
  },

  // === ARCHITECTURE (5) ===
  {
    id: 'arch-001',
    category: 'Architecture',
    difficulty: 'BEGINNER',
    question: 'What is Separation of Concerns in a Salesforce Apex architecture?',
    answer:
      'Splitting code into clear layers—Triggers (routing only), Service (business logic & orchestration), Domain (object-specific validation/defaults), and Selector (centralized SOQL queries). Each layer stays small, reusable, mockable in unit tests, and easy to evolve.',
    projectContext:
      'Putting all `Opportunity` SOQL inside `OpportunitySelector` means changing a query field or adding `WITH USER_MODE` updates one file instead of 12 triggers.',
    rubricPoints: [
      'Identifies Trigger, Service, Domain, and Selector roles',
      'Explains reuse and testability benefits',
    ],
    tags: ['architecture', 'soc', 'apex-enterprise'],
  },
  {
    id: 'arch-002',
    category: 'Architecture',
    difficulty: 'INTERMEDIATE',
    question: 'How do you design an idempotent integration receiver in Salesforce?',
    answer:
      'Require a unique idempotency key (e.g., External Event ID or External ID field) from the sender. Before creating records or charging actions, check/upsert using that key with a unique constraint so duplicate webhook retries return the original success response without duplicating records.',
    projectContext:
      'Payment webhooks frequently retry on network hiccups; storing `External_Event_Id__c` as Unique + External ID ensures a duplicate delivery never issues a double refund.',
    rubricPoints: [
      'Defines idempotency key with unique enforcement',
      'Handles duplicate webhook retry gracefully',
    ],
    tags: ['idempotency', 'integration-architecture'],
  },
  {
    id: 'arch-003',
    category: 'Architecture',
    difficulty: 'INTERMEDIATE',
    question: 'What factors determine whether to recommend a Single-Org vs. Multi-Org strategy?',
    answer:
      'Favor **Single-Org** for unified 360° customer views, shared reporting, simpler integrations, and lower licensing/governance overhead. Choose **Multi-Org** only for hard drivers such as strict regional data residency/regulatory isolation, autonomous acquired business units with incompatible processes, or hitting hard org limits.',
    projectContext:
      'A global SaaS company with one shared sales motion starts Single-Org with territory management, whereas a heavily regulated healthcare acquisition may require an isolated org.',
    rubricPoints: [
      'Lists concrete drivers for both Single-Org and Multi-Org',
      'Notes reporting/governance trade-offs',
    ],
    tags: ['multi-org', 'strategy', 'governance'],
  },
  {
    id: 'arch-004',
    category: 'Architecture',
    difficulty: 'ADVANCED',
    question: 'How do you handle long-running or high-volume synchronous UI operations cleanly?',
    answer:
      'Avoid blocking the LWC/user thread with heavy synchronous Apex. Offload processing to Batch/Queueable Apex or Platform Events, immediately return a job/tracking ID to the UI, and push completion updates back via empApi (Platform Events) or polling so the user gets responsive progress without hitting the 10-second CPU timeout.',
    projectContext:
      'Generating PDF renewal bundles for 500 Accounts runs as chained Queueable jobs and fires a `Bundle_Ready__e` event that notifies the rep’s LWC toast.',
    rubricPoints: [
      'Recognizes 10s sync CPU limit',
      'Combines async execution with event/polling UX feedback',
    ],
    tags: ['architecture', 'ux', 'async'],
  },
  {
    id: 'arch-005',
    category: 'Architecture',
    difficulty: 'ADVANCED',
    question: 'Why should custom configuration use Custom Metadata Types instead of Custom Settings?',
    answer:
      'Custom Metadata Types (CMDT) records are **deployable metadata**—they travel cleanly across sandboxes and production via source control, packages, or CI/CD, and SOQL queries against CMDT do not count against the 100-SOQL limit. Custom Settings are data records requiring post-deploy data seeding (still useful for org-wide user/profile hierarchy overrides).',
    projectContext:
      'Feature flags, integration endpoint toggles, and trigger bypass rules are stored in CMDT so every scratch org and CI run inherits identical config automatically.',
    rubricPoints: [
      'Mentions deployability of CMDT records vs. data-only Custom Settings',
      'Mentions zero SOQL limit consumption for CMDT queries',
    ],
    tags: ['cmdt', 'custom-settings', 'architecture'],
  },

  // === DEVOPS (5) ===
  {
    id: 'devops-001',
    category: 'DevOps',
    difficulty: 'BEGINNER',
    question: 'What is the role of `sfdx-project.json` and Scratch Orgs in Salesforce DX?',
    answer:
      '`sfdx-project.json` defines the source-driven project structure, package directories, namespace, and target API version. Scratch Orgs are ephemeral, source-driven environments spun up from a config file to develop and test isolated features cleanly without polluting a shared developer sandbox.',
    projectContext:
      'In CI pipelines, every pull request creates a fresh Scratch Org, pushes `force-app`, runs Apex tests, and deletes the org automatically when the check finishes.',
    rubricPoints: [
      'Explains `sfdx-project.json` role accurately',
      'Describes Scratch Orgs as disposable/source-driven',
    ],
    tags: ['sfdx', 'scratch-orgs', 'source-driven'],
  },
  {
    id: 'devops-002',
    category: 'DevOps',
    difficulty: 'BEGINNER',
    question: 'What are Salesforce’s minimum Apex test coverage requirements for production deployment?',
    answer:
      'Production deployments require at least **75% overall Apex code coverage** across the org, **every trigger** must have some coverage (>0%), and all tests must pass. Best practice goes further: assert business outcomes (`Assert.areEqual`), use `Test.startTest()`/`Test.stopTest()` for fresh limits, test bulk (200 records), and test negative/permission paths.',
    projectContext:
      'Testing a trigger with 200 Opportunities and verifying `Assert.isTrue` on an expected exception catches bulkification bugs that 1-record “coverage-only” tests miss.',
    rubricPoints: [
      'States 75% overall and >0% per trigger',
      'Emphasizes meaningful assertions, bulk tests, and `startTest`/`stopTest`',
    ],
    tags: ['testing', 'code-coverage', 'deployment'],
  },
  {
    id: 'devops-003',
    category: 'DevOps',
    difficulty: 'INTERMEDIATE',
    question: 'How should you use `Test.startTest()` and `Test.stopTest()` in Apex unit tests?',
    answer:
      'Place test data setup before `Test.startTest()`. Inside the block, Salesforce provides a **fresh set of governor limits** specifically for the code under test. Calling `Test.stopTest()` forces any asynchronous operations (`@future`, Queueable, Batch) enqueued inside the block to execute synchronously so you can assert their final outcomes.',
    projectContext:
      'After inserting 200 Accounts in setup, wrapping the Queueable enqueue inside `startTest()`/`stopTest()` verifies the async callout mock updated all 200 records before assertions run.',
    rubricPoints: [
      'Explains fresh governor limits for the code under test',
      'Explains synchronous flushing of async jobs on `stopTest()`',
    ],
    tags: ['apex-tests', 'async-testing'],
  },
  {
    id: 'devops-004',
    category: 'DevOps',
    difficulty: 'INTERMEDIATE',
    question: 'Compare Unlocked Packages vs. org-based Metadata deployments.',
    answer:
      'Org-based deployments push raw metadata diffs directly into a target org (flexible for a single monolith repo). Unlocked Packages version cohesive sets of metadata into installable, upgradeable artifacts with explicit dependencies—ideal for larger multi-team orgs that need safer rollbacks and modular ownership.',
    projectContext:
      'A growing enterprise splits its monolith into a `core-schema` package and a `sales-automation` package so independent teams deploy without stepping on each other.',
    rubricPoints: [
      'Contrasts raw metadata deploy vs. versioned modular packages',
      'Mentions dependency management and upgradeability',
    ],
    tags: ['unlocked-packages', 'devops', 'alm'],
  },
  {
    id: 'devops-005',
    category: 'DevOps',
    difficulty: 'ADVANCED',
    question: 'What is `RunSpecifiedTests` vs. `RunLocalTests` in CI/CD production deployments?',
    answer:
      '`RunLocalTests` runs every test in the org except managed packages—safer for broad releases but slow in large orgs. `RunSpecifiedTests` runs only the named test classes, dramatically speeding up targeted deployments, **provided** those specified tests alone achieve >=75% coverage on every deployed class and trigger.',
    projectContext:
      'A mature CI pipeline runs `RunSpecifiedTests` on PR validation for fast feedback and schedules nightly `RunLocalTests` against staging to catch cross-feature regressions.',
    rubricPoints: [
      'Explains speed vs. regression-safety trade-off',
      'States the per-deployed-class 75% requirement for `RunSpecifiedTests`',
    ],
    tags: ['ci-cd', 'deployments', 'testing'],
  },
  ...APEX_AND_TRIGGERS_QUESTIONS,
  ...ASYNC_AND_LWC_QUESTIONS,
  ...FLOWS_AND_SECURITY_QUESTIONS,
  ...INTEGRATIONS_AND_DATA_QUESTIONS,
  ...ARCH_AND_DEVOPS_QUESTIONS,
];

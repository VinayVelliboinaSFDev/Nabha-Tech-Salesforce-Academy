import type { ProjectScenario } from './schema';

/**
 * Real-World Projects Batch 5 — Final 7 blueprints completing ALL 30 / 30 Real-World Projects!
 * Covers Approval Escalation, Account Hierarchy LWC, Analytics Dashboard, External API Sync,
 * Resilient Async Processing, Security Audit App, and Complete Enterprise Capstone.
 */
export const PROJECTS_BATCH_5: ReadonlyArray<ProjectScenario> = [
  {
    slug: 'approval-escalation-framework',
    title: 'Overdue Approval Escalation Framework',
    category: 'Flows & Automation',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'record-triggered-flow-order',
    summary:
      'Monitor pending `ProcessInstanceWorkitem` approvals on a schedule, remind approvers at 24h, and escalate stalled requests at 48h.',
    businessRequirement:
      'Prevent revenue deals and procurement requests from stalling when approvers travel or miss emails by sending automated reminders and escalating overdue work items to their backup manager.',
    currentPain:
      'Sales reps chase VP approvals manually in chat when pending items sit forgotten for days.',
    proposedArchitecture:
      'A `Schedulable` job executes a Batch querying `ProcessInstanceWorkitem` joined with `ProcessInstance` older than 24h/48h, sending reminders first and escalating/reassigning `ActorId` to the approver’s configured delegate after 48 business hours.',
    implementationSteps: [
      { id: 's1', title: 'Query Pending Approval Workitems', detail: 'Select `Id`, `ActorId`, `CreatedDate`, `ProcessInstance.TargetObjectId` cleanly in `start()`.' },
      { id: 's2', title: 'Build Delegate Fallback Mapping', detail: 'Read `User.DelegatedApproverId` or `User.ManagerId` safely when escalating overdue items.' },
      { id: 's3', title: 'Track Reminder History', detail: 'Log `Approval_Escalation_Log__c` so the same pending item never receives duplicate 24h reminders.' },
      { id: 's4', title: 'Notify Rep & Escalated Approver', detail: 'Send clear email + Custom Notification links directly to the Approval item.' },
    ],
    codeExample: {
      filename: 'StaleApprovalSelector.cls',
      language: 'apex',
      source: `public inherited sharing class StaleApprovalSelector {
    public static List<ProcessInstanceWorkitem> findPendingBefore(Datetime cutoff) {
        return [
            SELECT Id, ActorId, CreatedDate,
                   ProcessInstance.TargetObjectId,
                   ProcessInstance.ProcessDefinition.DeveloperName
            FROM ProcessInstanceWorkitem
            WHERE CreatedDate < :cutoff
            LIMIT 200
        ];
    }
}`,
    },
    testingNotes: [
      'Test both reminder (<48h) and escalation (>=48h) branches plus missing `DelegatedApproverId` fallback.',
      'Confirm already-reminded items are skipped on subsequent hourly runs.',
    ],
    limitsAndPerformance:
      'Run off-peak hourly/twice-daily using indexed `CreatedDate` filters and bulkified `User` lookups.',
    failureHandling:
      'If reassigning to an inactive delegate fails, fall back cleanly to the Deal Desk Queue and log the exception.',
    securityNotes:
      'Execute reassignment strictly under a scoped Automation user with explicit Modify/Approve rights only where required.',
    deploymentNotes:
      'Document CRON expression (`0 0 9-18 ? * MON-FRI`) and test delegate lookup permissions in UAT.',
    interviewDiscussion: [
      'Which Salesforce objects store active pending approval steps vs. completed approval history?',
      'How do you avoid sending duplicate hourly reminders for the same overdue approval?',
    ],
  },
  {
    slug: 'account-hierarchy-management',
    title: 'Scalable Account Hierarchy Tree LWC',
    category: 'LWC & UI Engineering',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'lwc-wire-apex-flow',
    summary:
      'Visualize multi-level parent/subsidiary Account hierarchies safely in `lightning-tree-grid` with lazy loading and rolled-up revenue totals.',
    businessRequirement:
      'Display global corporate hierarchies (up to 6 levels deep, 500+ subsidiaries) directly on any Account page with instant click-through and rolled-up open pipeline.',
    currentPain:
      'The standard hierarchy popup truncates large trees, omits custom pipeline columns, and executes poorly across deep subsidiaries.',
    proposedArchitecture:
      'Resolve the root parent upward safely (cycle-guarded `Set<Id>`), load children lazily level-by-level via `@AuraEnabled(cacheable=true)` Apex (`WITH USER_MODE`), and render nodes in **`lightning-tree-grid`** with optional rollup summary aggregates.',
    implementationSteps: [
      { id: 's1', title: 'Write Cycle-Safe Tree Loader', detail: 'Guard against accidental circular `ParentId` references using a `Set<Id> visited`.' },
      { id: 's2', title: 'Aggregate Pipeline Roll-Ups', detail: 'Compute open Opportunity totals per branch in a single `GROUP BY AccountId` SOQL query.' },
      { id: 's3', title: 'Render Lazy `lightning-tree-grid`', detail: 'Expand nodes on demand so initial page load only fetches immediate children.' },
      { id: 's4', title: 'Test Deep & Skewed Trees', detail: 'Add Apex and Jest specs covering 1-node roots, 6-level depth, and hidden restricted subsidiaries.' },
    ],
    codeExample: {
      filename: 'AccountHierarchyLoader.cls',
      language: 'apex',
      source: `public with sharing class AccountHierarchyLoader {
    @AuraEnabled(cacheable=true)
    public static List<Account> getDirectChildren(Id parentAccountId) {
        if (parentAccountId == null) return new List<Account>();
        return [
            SELECT Id, Name, Industry, AnnualRevenue, ParentId
            FROM Account
            WHERE ParentId = :parentAccountId
            WITH USER_MODE
            ORDER BY Name
            LIMIT 200
        ];
    }
}`,
    },
    testingNotes: [
      'Use `System.runAs()` to verify restricted subsidiary Accounts are omitted seamlessly without crashing tree rendering.',
      'Verify circular parent edge cases stop immediately without infinite recursion.',
    ],
    limitsAndPerformance:
      'Lazy level-by-level loading prevents hitting 50,000 SOQL rows or 6 MB heap on massive enterprise conglomerates.',
    failureHandling:
      'Cap expansion depth gracefully and show a "View filtered report" link when a single parent holds > 200 subsidiaries.',
    securityNotes:
      'Always enforce `with sharing` + `WITH USER_MODE` so hierarchy totals never leak restricted subsidiary amounts.',
    deploymentNotes:
      'Expose the LWC on Account Lightning Record Pages with clear empty-state text for standalone Accounts.',
    interviewDiscussion: [
      'Why is lazy-loading child branches preferable to querying the entire hierarchy in one SOQL loop?',
      'How can you calculate "Ultimate Parent Account ID" cleanly without SOQL in a loop?',
    ],
  },
  {
    slug: 'lwc-analytics-dashboard',
    title: 'Interactive LWC Analytics Dashboard',
    category: 'LWC & UI Engineering',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'lwc-wire-apex-flow',
    summary:
      'Build a responsive executive KPI dashboard combining aggregate SOQL queries, reactive filters, cached wire adapters, and accessible summary cards.',
    businessRequirement:
      'Provide Sales & Service VPs a fast single-page view of pipeline by stage, open SLA breaches, and monthly trend KPIs filterable by region and quarter.',
    currentPain:
      'Standard dashboard refreshes are capped and slow when executives slice metrics interactively across multiple custom filters.',
    proposedArchitecture:
      'Serve server-aggregated `GROUP BY` summaries from `@AuraEnabled(cacheable=true)` Apex (`WITH USER_MODE`). Drive reactive filter pills (`region`, `fiscalQuarter`) through `@wire` parameters, rendering clean accessible SVG/HTML bar visualizations and drill-down tables.',
    implementationSteps: [
      { id: 's1', title: 'Author Selective Aggregate Endpoint', detail: 'Use indexed date bounds and `GROUP BY` queries so Apex returns tiny summary DTOs.' },
      { id: 's2', title: 'Wire Reactive Filters', detail: 'Connect region/quarter picklists to `$region` / `$quarter` reactive wire parameters.' },
      { id: 's3', title: 'Render Accessible KPI Cards & Charts', detail: 'Provide ARIA labels, keyboard-focusable bars, and tabular fallback summaries.' },
      { id: 's4', title: 'Handle Loading, Empty & Error States', detail: 'Show skeleton cards during fetch and clear empty guidance when zero deals match.' },
    ],
    codeExample: {
      filename: 'PipelineDashboardController.cls',
      language: 'apex',
      source: `public with sharing class PipelineDashboardController {
    @AuraEnabled(cacheable=true)
    public static List<AggregateResult> getStageSummary(Integer yearNum) {
        return [
            SELECT StageName, COUNT(Id) dealCount, SUM(Amount) totalAmount
            FROM Opportunity
            WHERE CALENDAR_YEAR(CloseDate) = :yearNum
              AND IsClosed = false
            WITH USER_MODE
            GROUP BY StageName
        ];
    }
}`,
    },
    testingNotes: [
      'Confirm non-executive personas only see pipeline sums for Opportunities they are authorized to read.',
      'Write Jest tests checking filter changes trigger updated wire calls and render empty states accurately.',
    ],
    limitsAndPerformance:
      'Remember `AggregateResult` queries still count rows scanned toward the 50,000-row SOQL limit—bound filters tightly by date range.',
    failureHandling:
      'Gracefully catch `LIMIT` exceptions or empty results without breaking sibling KPI widgets.',
    securityNotes:
      'Never run dashboard aggregate queries in `without sharing` unless explicitly approved and masked for anonymous executive rollups.',
    deploymentNotes:
      'Deploy Apex DTO controller, LWC dashboard bundle, Jest specs, and App Page flexipage metadata.',
    interviewDiscussion: [
      'When do you prefer standard Salesforce Reports/Dashboards vs. a custom LWC analytics page?',
      'Why do SOQL aggregate queries still risk hitting the 50,000-row query limit?',
    ],
  },
  {
    slug: 'external-api-synchronisation',
    title: 'External SaaS REST API Synchronisation',
    category: 'Integrations & Resilience',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Consume a paginated third-party SaaS REST API via External Credentials, transform JSON into Salesforce sObjects, upsert cleanly, and track checkpoints.',
    businessRequirement:
      'Pull updated subscription accounts and billing statuses from an external SaaS API every hour, handling pagination tokens, rate limits (`429`), and partial row errors cleanly.',
    currentPain:
      'Manual CSV exports from the SaaS billing portal leave Account renewal teams working off stale subscription statuses.',
    proposedArchitecture:
      'Schedule a `Queueable` (`Database.AllowsCallouts`) that reads the last `Sync_Checkpoint__c` timestamp, fetches paginated pages via `callout:SaaS_Billing/v1/subscriptions?cursor=...`, chains the next page cursor safely, and upserts via `External_Subscription_Id__c`.',
    implementationSteps: [
      { id: 's1', title: 'Configure External Credential', detail: 'Secure API token / OAuth 2.0 secrets outside Apex and grant Principal Access via Permission Set.' },
      { id: 's2', title: 'Parse JSON With Typed DTOs', detail: 'Deserialize responses strictly into wrapper classes checking `statusCode == 200` first.' },
      { id: 's3', title: 'Handle Cursor Pagination & Chaining', detail: 'Process one page per Queueable transaction, chaining next cursor cleanly with fresh callout limits.' },
      { id: 's4', title: 'Upsert & Advance Checkpoint', detail: 'Upsert via unique External ID with `allOrNone = false` and advance checkpoint *only* after clean processing.' },
    ],
    codeExample: {
      filename: 'SubscriptionPageParser.cls',
      language: 'apex',
      source: `public with sharing class SubscriptionPageParser {
    public class PageDto {
        public List<SubItem> items;
        public String nextCursor;
    }
    public class SubItem {
        public String id;
        public String status;
        public String accountExternalId;
    }

    public static PageDto parse(String jsonBody) {
        return (PageDto) JSON.deserialize(jsonBody, PageDto.class);
    }
}`,
    },
    testingNotes: [
      'Mock a 2-page cursor response, a `429 Too Many Requests` backoff case, and a malformed JSON payload.',
      'Assert checkpoint timestamp does **not** advance when a page fetch fails mid-run.',
    ],
    limitsAndPerformance:
      'Processing one paginated chunk per Queueable keeps CPU, heap (12 MB), and callout count well below limits.',
    failureHandling:
      'Inspect `Retry-After` on HTTP `429` and delay next Queueable using `AsyncOptions.MinimumQueueableDelayInMinutes`.',
    securityNotes:
      'URL-encode dynamic cursor tokens with `EncodingUtil.urlEncode()` and never log bearer headers.',
    deploymentNotes:
      'Provision staging/prod Named Credentials separately and verify initial checkpoint value before enabling the schedule.',
    interviewDiscussion: [
      'Why is advancing a sync checkpoint *only after* successful DML critical for data integrity?',
      'How do you respect external API rate limits when pulling 50 paginated JSON pages?',
    ],
  },
  {
    slug: 'resilient-async-processing',
    title: 'Resilient Async Orchestration Architecture',
    category: 'Async Apex & LDV',
    level: 'ADVANCED',
    estimatedHours: 7,
    status: 'COMPLETE',
    simulationSceneId: 'batch-apex-timeline',
    summary:
      'Combine Queueable chaining, Batch Apex, `System.Finalizer`, `AsyncOptions`, and job-state tracking into a self-healing background job framework.',
    businessRequirement:
      'Execute multi-stage nightly revenue processing (Stage 1: extract → Stage 2: tax callouts → Stage 3: ledger roll-up → Stage 4: notify ops) with safe recovery after any stage crashes.',
    currentPain:
      'Unmonitored chains of `@future` calls silently fail halfway through nightly runs with zero restart capability or alert visibility.',
    proposedArchitecture:
      'Model each run inside an `Async_Job_Tracker__c` state machine (`QUEUED → RUNNING → RETRYING → COMPLETED / DEAD_LETTER`). Wrap every Queueable with `System.Finalizer`, limit retries via `AsyncOptions` backoff delays, and gate dependent stages strictly on prior success.',
    implementationSteps: [
      { id: 's1', title: 'Create Async_Job_Tracker__c State Object', detail: 'Track `Run_Id__c`, `Stage__c`, `Status__c`, `Attempt__c`, `Error_Summary__c`, and `Started_At__c`.' },
      { id: 's2', title: 'Attach Finalizer to Every Job', detail: 'Catch unhandled exceptions and uncatchable governor limits cleanly inside `Finalizer.execute()`.' },
      { id: 's3', title: 'Enforce Idempotent Stage Transitions', detail: 'Verify current state before executing so manual reruns resume strictly from the failed stage.' },
      { id: 's4', title: 'Add Admin Monitoring List View', detail: 'Surface `DEAD_LETTER` and stalled `RUNNING` jobs (> 2h) with a quick retry action.' },
    ],
    codeExample: {
      filename: 'TrackedJobFinalizer.cls',
      language: 'apex',
      source: `public with sharing class TrackedJobFinalizer implements Finalizer {
    private final Id trackerId;
    private final Integer attempt;

    public TrackedJobFinalizer(Id trackerId, Integer attempt) {
        this.trackerId = trackerId;
        this.attempt = attempt;
    }

    public void execute(FinalizerContext ctx) {
        String nextStatus = (ctx.getResult() == ParentJobResult.SUCCESS)
            ? 'COMPLETED'
            : (attempt < 3 ? 'RETRYING' : 'DEAD_LETTER');
        update new Async_Job_Tracker__c(Id = trackerId, Status__c = nextStatus);
    }
}`,
    },
    testingNotes: [
      'Simulate both `ParentJobResult.SUCCESS` and unhandled exception failures verifying status transitions to `RETRYING` then `DEAD_LETTER`.',
      'Verify chained depth stays cleanly within Org/AsyncOptions limits.',
    ],
    limitsAndPerformance:
      'Respect the 5-concurrent Batch job limit (Flex Queue holds up to 100 waiting jobs) and monitor daily Async Apex execution quota.',
    failureHandling:
      'Use `AsyncOptions.MinimumQueueableDelayInMinutes` (0–10 min) on retries so transient downstream outages have time to recover.',
    securityNotes:
      'Restrict `Async_Job_Tracker__c` replay actions to Operations/Admin Permission Sets and scrub secrets from `Error_Summary__c`.',
    deploymentNotes:
      'Deploy tracker object, base finalizer, stage classes, monitoring List View, and schedule wrapper together.',
    interviewDiscussion: [
      'Why can `System.Finalizer` catch failures that a normal `try/catch (Exception e)` misses?',
      'What happens when you try to enqueue more than 50 Queueables inside one synchronous transaction?',
    ],
  },
  {
    slug: 'enterprise-security-audit-app',
    title: 'Enterprise Security & Permission Audit App',
    category: 'Security & Sharing',
    level: 'ADVANCED',
    estimatedHours: 8,
    status: 'COMPLETE',
    simulationSceneId: 'crud-fls-sharing-layers',
    summary:
      'Audit over-privileged users, risky `ModifyAllData` / `ViewAllData` grants, stale inactive admins, and sharing exposure from one governed admin dashboard.',
    businessRequirement:
      'Help security teams review who holds high-risk permissions across Profiles and Permission Sets quarterly, flagging least-privilege violations before SOC2/ISO audits.',
    currentPain:
      'Permissions sprawl across dozens of cloned Profiles and hundreds of Permission Sets with no centralized visibility.',
    proposedArchitecture:
      'Query `PermissionSet`, `PermissionSetAssignment`, `ObjectPermissions`, and `FieldPermissions` via a read-only Admin Audit Service. Separate **CRUD**, **FLS**, and **Record-Level Sharing (OWD/Sharing Rules)** clearly in the report output and snapshot findings weekly to `Security_Audit_Snapshot__c`.',
    implementationSteps: [
      { id: 's1', title: 'Audit High-Risk System Permissions', detail: 'Query active users holding `PermissionsModifyAllData`, `PermissionsViewAllData`, or `PermissionsManageUsers`.' },
      { id: 's2', title: 'Inspect Object CRUD & Sensitive FLS', detail: 'Join `ObjectPermissions` and `FieldPermissions` to spot unintended Delete/Edit grants on financial/PII fields.' },
      { id: 's3', title: 'Flag Stale Inactive & Unlogged Admins', detail: 'Cross-reference `User.LastLoginDate` (> 60 days) with privileged Permission Set assignments.' },
      { id: 's4', title: 'Render Audit Matrix & Export CSV', detail: 'Present separate CRUD / FLS / Sharing tabs inside an Admin-only LWC with sign-off tracking.' },
    ],
    codeExample: {
      filename: 'HighRiskPermissionAudit.cls',
      language: 'apex',
      source: `public with sharing class HighRiskPermissionAudit {
    public static List<PermissionSetAssignment> findModifyAllUsers() {
        return [
            SELECT AssigneeId, Assignee.Name, Assignee.Username, PermissionSet.Name
            FROM PermissionSetAssignment
            WHERE Assignee.IsActive = true
              AND PermissionSet.PermissionsModifyAllData = true
            WITH USER_MODE
            LIMIT 200
        ];
    }
}`,
    },
    testingNotes: [
      'Verify non-admin personas cannot access the Security Audit LWC or underlying snapshot records.',
      'Test that both Profile-owned (`IsOwnedByProfile = true`) and standalone Permission Sets appear accurately.',
    ],
    limitsAndPerformance:
      'Run full cross-object `FieldPermissions` sweeps inside Batch Apex rather than synchronous LWC requests.',
    failureHandling:
      'Capture partial audit scan timestamps cleanly so auditors always see data freshness.',
    securityNotes:
      'Strictly restrict the audit app itself to InfoSec / System Admin Permission Sets—permission maps are valuable reconnaissance for attackers.',
    deploymentNotes:
      'Ship read-only audit Apex, snapshot object, LWC dashboard, and dedicated `Security_Auditor` Permission Set.',
    interviewDiscussion: [
      'Why do queries on `PermissionSet` also return Profile permissions in Salesforce?',
      'Why must an audit report keep CRUD, FLS, and Record-Level Sharing separated rather than merging them into one "Access" column?',
    ],
  },
  {
    slug: 'complete-enterprise-salesforce-app',
    title: 'Complete Enterprise CRM Capstone Application',
    category: 'Enterprise Architecture',
    level: 'ADVANCED',
    estimatedHours: 16,
    status: 'COMPLETE',
    simulationSceneId: 'crud-fls-sharing-layers',
    summary:
      'Deliver an end-to-end production Salesforce application combining data model, layered Apex, Flows, LWCs, Async, REST, Security, LDV, CI/CD, and Monitoring.',
    businessRequirement:
      'Architect and deliver a global B2B Revenue & Service CRM uniting Account/Opportunity/Order/Case lifecycle, ERP sync, executive LWCs, automated SLA escalations, strict CRUD/FLS/Sharing separation, and automated GitHub CI/CD.',
    currentPain:
      'Disconnected tools, ungoverned metadata edits, slow unindexed pages, and unmonitored integrations prevent the business from scaling cleanly past 500 users.',
    proposedArchitecture:
      'Combine 4 modular SFDX domains (`core`, `sales`, `service`, `integrations`), Private OWD + Permission Set Groups + `WITH USER_MODE`, Before-Save Flows + `TriggerHandler` framework, Batch/Queueable ERP sync via External Credentials + Platform Events, Big Object archiving, and PR-gated `sf` CI/CD.',
    implementationSteps: [
      { id: 's1', title: 'Discovery, ERD & Security Matrix', detail: 'Document NFRs, 5-year volumes, normalized ERD with External IDs, and separate CRUD/FLS/Sharing matrix.' },
      { id: 's2', title: 'Modular Build Across Declarative & Code', detail: 'Implement Before-Save Flows, layered Service/Domain/Selector Apex, reactive LWCs, and async pipelines.' },
      { id: 's3', title: 'Integrate & Harden for Failure', detail: 'Wire External Credentials, idempotent Platform Events/REST sync, retries, dead-letter logs, and Big Object archival.' },
      { id: 's4', title: 'Automate CI/CD, Tests & Day-2 Ops', detail: 'Enforce 200-row bulk tests, `System.runAs()`, LWC Jest, PMD/Graph Engine, Feature Flags, and monitoring dashboards.' },
    ],
    codeExample: {
      filename: 'capstone_architecture_checklist.txt',
      language: 'text',
      source: `CAPSTONE RELEASE GATE (ALL 10 ACADEMY PILLARS):
[x] Data Model   : Standard reuse, External IDs, zero skew > 10k children
[x] Security     : Private OWD, Permission Set Groups, WITH USER_MODE / stripInaccessible
[x] Automation   : Before-Save Flows + 1 Trigger per object + Set<Id> recursion guard
[x] Async & Sync : Queueable + Finalizer, Batch chunks, Platform Events (After Commit)
[x] UI           : Reactive LWCs, LDS caching, accessible states, Jest coverage
[x] Integrations : Named + External Credentials, idempotency keys, backoff retries
[x] LDV & DR     : Selective Query Plans (<1.0), Big Object archive, tested backups
[x] DevOps & AI  : Git PRs, sf dry-run CI, PMD/Graph Engine, Feature Flags, Observability`,
    },
    testingNotes: [
      'Pass 200-record bulk tests, LWC Jest suites, negative `System.runAs()` security tests, and `HttpCalloutMock` failure branches.',
      'Execute a full Sandbox dress rehearsal validating Quick Deploy, Feature Flags, smoke tests, and rollback drill.',
    ],
    limitsAndPerformance:
      'Keep peak 200-row synchronous transactions below 50% of SOQL/DML/CPU/Heap budgets and verify Query Plan cost `< 1.0` on LDV objects.',
    failureHandling:
      'Every async and integration path must surface dead-letter alerts, correlation IDs, and idempotent admin replay tools.',
    securityNotes:
      'Zero secrets in Git or Apex, dedicated least-privilege Integration Users, annual JWT rotation, and regular permission audits.',
    deploymentNotes:
      'Promote modular Unlocked Packages or delta manifests through Dev → QA → UAT → Production with manual approval gates and immutable Git tags.',
    interviewDiscussion: [
      'Defend every major trade-off in your capstone: Flow vs. Apex, CDC vs. Platform Events, and Lookup vs. Master-Detail.',
      'How would you operate, monitor, and evolve this org safely during Year 2 at 5× data volume?',
    ],
  },
];

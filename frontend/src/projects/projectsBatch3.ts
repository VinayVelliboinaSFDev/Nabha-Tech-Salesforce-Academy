import type { ProjectScenario } from './schema';

/**
 * Real-World Projects Batch 3 — 6 production-grade blueprints (total: 16 / 30).
 * Covers Reusable LWC Lookup, High-Volume Data Migration, Order-to-Cash,
 * Lead Assignment Engine, Contact Sync, and Case Archiving Framework.
 */
export const PROJECTS_BATCH_3: ReadonlyArray<ProjectScenario> = [
  {
    slug: 'reusable-lwc-lookup-component',
    title: 'Reusable Multi-Object LWC Lookup Component',
    category: 'LWC & UI Engineering',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'lwc-wire-apex-flow',
    summary:
      'Create a debounced, keyboard-accessible LWC lookup supporting multiple sObjects, dynamic filtering, selection clearing, and validation.',
    businessRequirement:
      'Provide a single reusable lookup input that searches Accounts, Contacts, or custom objects dynamically by Name/Code, emits selected record events to parent forms, and supports required-field validation.',
    currentPain:
      'Custom forms drop raw Salesforce ID text inputs or duplicate fragile lookup code that hammers Apex on every keystroke.',
    proposedArchitecture:
      'Debounce keyboard input (300 ms) inside the LWC, call a `@AuraEnabled(cacheable=true)` Apex search method enforcing an object/field allowlist and `WITH USER_MODE`, and emit `CustomEvent(\'select\')` with the chosen record payload.',
    implementationSteps: [
      { id: 's1', title: 'Build Allowlisted Search Controller', detail: 'Validate `objectApiName` and `displayField` against an explicit allowlist before querying with bind variables.' },
      { id: 's2', title: 'Add Debounce & Keyboard Navigation', detail: 'Use `setTimeout` debounce (300 ms) plus `ArrowDown`/`ArrowUp`/`Enter`/`Escape` aria-combobox support.' },
      { id: 's3', title: 'Emit Typed Selection Events', detail: 'Dispatch `select` and `clear` CustomEvents and expose an `@api reportValidity()` method.' },
      { id: 's4', title: 'Add Jest Unit Tests', detail: 'Verify debounced Apex calls, empty-result states, selection clearing, and keyboard selection.' },
    ],
    codeExample: {
      filename: 'LookupController.cls',
      language: 'apex',
      source: `public with sharing class LookupController {
    private static final Set<String> ALLOWED_OBJECTS = new Set<String>{
        'Account', 'Contact', 'Product2'
    };

    @AuraEnabled(cacheable=true)
    public static List<SObject> searchRecords(String objectName, String term) {
        if (!ALLOWED_OBJECTS.contains(objectName) || String.isBlank(term) || term.trim().length() < 2) {
            return new List<SObject>();
        }
        String pattern = '%' + term.trim() + '%';
        String soql = 'SELECT Id, Name FROM ' + objectName +
            ' WHERE Name LIKE :pattern WITH USER_MODE ORDER BY Name LIMIT 10';
        return Database.query(soql);
    }
}`,
    },
    testingNotes: [
      'Assert disallowed object names return empty/error safely (preventing dynamic SOQL injection).',
      'Test LWC screen-reader attributes (`role="combobox"`, `aria-expanded`, `aria-activedescendant`).',
    ],
    limitsAndPerformance:
      'Enforce minimum 2-character query length, 300 ms debounce, and `LIMIT 10` to conserve Apex calls and avoid non-selective wildcard scans.',
    failureHandling:
      'Display inline error text when Apex fails or when the user submits a form with a required lookup cleared.',
    securityNotes:
      'Always allowlist dynamic object API names and apply `WITH USER_MODE` so CRUD, FLS, and record-level sharing are enforced.',
    deploymentNotes:
      'Ship LWC bundle, Apex controller, Jest tests, and an example App Builder page configuration.',
    interviewDiscussion: [
      'Why combine debouncing with a minimum character threshold on lookup search inputs?',
      'How do you prevent SOQL injection when the object API name is passed dynamically from LWC?',
    ],
  },
  {
    slug: 'high-volume-data-migration',
    title: 'High-Volume Legacy CRM Data Migration',
    category: 'Data Management & LDV',
    level: 'ADVANCED',
    estimatedHours: 8,
    status: 'COMPLETE',
    simulationSceneId: 'batch-apex-timeline',
    summary:
      'Migrate 1M+ legacy Accounts, Contacts, Opportunities, and Cases safely using External IDs, automation bypasses, Bulk API 2.0, and reconciliation.',
    businessRequirement:
      'Cut over 1.2M historical records from a legacy CRM with preserved `CreatedDate`/`CreatedById` audit fields, zero broken parent lookups, and 100% row-and-sum reconciliation.',
    currentPain:
      'Unsequenced CSV uploads break lookups, fire thousands of customer email alerts, and hit `UNABLE_TO_LOCK_ROW` errors during go-live weekend.',
    proposedArchitecture:
      'Assign unique indexed `Legacy_Id__c` External IDs on every target object. Gate noisy Flows/triggers behind a `Bypass_Automation` Custom Permission. Load parent-before-child sorted by `ParentId` via **Bulk API 2.0** upsert jobs, then reconcile counts and `SUM(Amount)`.',
    implementationSteps: [
      { id: 's1', title: 'Profile & Cleanse Source Data', detail: 'Deduplicate emails/names, standardize Country/State picklists, and flag orphan foreign keys.' },
      { id: 's2', title: 'Configure Audit Fields & Bypass', detail: 'Enable Create Audit Fields temporarily via Permission Set and bypass email/assignment Flows for migration user.' },
      { id: 's3', title: 'Run Two-Pass Hierarchy & Child Loads', detail: 'Insert Accounts first, update `ParentId` second, then load Contacts, Opportunities, Line Items, and Cases sorted by parent ID.' },
      { id: 's4', title: 'Reconcile Counts & Totals', detail: 'Compare source vs. Salesforce record counts and financial totals before reopening org access.' },
    ],
    codeExample: {
      filename: 'reconcile_migration.soql',
      language: 'soql',
      source: `-- Run after Bulk API 2.0 upsert completes and failedResults CSV is reviewed
SELECT COUNT(Id) totalAccounts FROM Account WHERE Legacy_Id__c != null

SELECT COUNT(Id) oppCount, SUM(Amount) totalPipeline
FROM Opportunity
WHERE Legacy_Id__c != null`,
    },
    testingNotes: [
      'Execute at least two full dress rehearsals in a Full Copy Sandbox measuring exact elapsed cutover time.',
      'Confirm zero email alerts or customer notifications fired during the mock migration.',
    ],
    limitsAndPerformance:
      'Sort child CSV rows by parent `AccountId` before Bulk API 2.0 upload to minimize parallel parent lock contention. Defer sharing calculations for huge loads.',
    failureHandling:
      'Retain `successfulResults`, `failedResults`, and `unprocessedRecords` CSV outputs for every job; remediate and re-upsert cleanly via `Legacy_Id__c`.',
    securityNotes:
      'Revoke `Create Audit Fields` and `Bypass_Automation` Permission Sets immediately after cutover sign-off; mask PII in lower sandboxes.',
    deploymentNotes:
      'Maintain a timestamped cutover runbook with explicit Go/No-Go checkpoints and rollback criteria.',
    interviewDiscussion: [
      'How do you migrate self-referential `Account.ParentId` hierarchies cleanly in one weekend?',
      'Why must `CreatedDate` and `CreatedById` be populated on insert rather than update?',
    ],
  },
  {
    slug: 'order-to-cash-application',
    title: 'End-to-End Order-to-Cash Application',
    category: 'Enterprise Architecture',
    level: 'ADVANCED',
    estimatedHours: 10,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Model quotes, orders, fulfillment statuses, invoices, and payment reconciliation across Salesforce, Flows, Apex, and async webhooks.',
    businessRequirement:
      'Convert Closed-Won Opportunities into Orders automatically, track fulfillment milestones, generate external invoices, reconcile webhook payment status, and expose executive dashboards.',
    currentPain:
      'Disconnected spreadsheets across Sales, Fulfillment, and Finance cause delayed billing and uncollected overdue invoices.',
    proposedArchitecture:
      'Use standard `Account`, `Opportunity`, `Order`, `OrderItem`, plus custom `Invoice__c` and `Payment__c` objects. Service-layer Apex creates Orders atomically inside a `Savepoint`, publishes `Order_Fulfilled__e` for billing integration, and updates invoice balance via idempotent `@RestResource` payment webhooks.',
    implementationSteps: [
      { id: 's1', title: 'Design Normalized Data Model', detail: 'Link Opportunity → Order → OrderItem → Invoice__c → Payment__c with External IDs for billing sync.' },
      { id: 's2', title: 'Automate Atomic Order Creation', detail: 'Wrap Order + OrderItem generation inside `Database.setSavepoint()` so partial orders never persist.' },
      { id: 's3', title: 'Integrate Payment Webhook', detail: 'Expose versioned `@RestResource` `/v1/payments/*` verifying idempotency key and updating `Paid_Amount__c`.' },
      { id: 's4', title: 'Build Executive KPI Dashboards', detail: 'Track Days Sales Outstanding (DSO), pending fulfillments, and failed invoice syncs.' },
    ],
    codeExample: {
      filename: 'OrderConversionService.cls',
      language: 'apex',
      source: `public with sharing class OrderConversionService {
    public static Id convertFromOpportunity(Opportunity opp, List<OpportunityLineItem> items) {
        Savepoint sp = Database.setSavepoint();
        try {
            Order ord = new Order(
                AccountId = opp.AccountId,
                OpportunityId = opp.Id,
                EffectiveDate = Date.today(),
                Status = 'Draft',
                Pricebook2Id = opp.Pricebook2Id
            );
            insert as user ord;
            return ord.Id;
        } catch (Exception ex) {
            Database.rollback(sp);
            throw ex;
        }
    }
}`,
    },
    testingNotes: [
      'Test rollback integrity when an invalid `OrderItem` fails after the parent `Order` inserts.',
      'Send duplicate payment webhook payloads with the same `Payment_Ext_Id__c` and verify balance increments only once.',
    ],
    limitsAndPerformance:
      'Bulkify Order creation across multiple Closed-Won Opportunities; offload PDF invoice generation and ERP sync to Queueable Apex.',
    failureHandling:
      'Publish `Error_Log__e` (`Publish Immediately`) if rollback fires so finance ops retains an audit record of failed conversions.',
    securityNotes:
      'Enforce `with sharing` + `as user` DML for reps; keep `Paid_Amount__c` and `Invoice_Status__c` read-only for Sales profiles.',
    deploymentNotes:
      'Deploy schema, Permission Sets, Services, Webhook REST API, and dashboards together; verify webhook OAuth credentials post-deploy.',
    interviewDiscussion: [
      'Why does an `Error_Log__c` inserted before `Database.rollback(sp)` disappear?',
      'How do you guarantee duplicate Stripe/ERP payment webhooks never double-count revenue?',
    ],
  },
  {
    slug: 'lead-assignment-engine',
    title: 'Weighted Territory Lead Assignment Engine',
    category: 'Service Cloud & Automation',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'record-triggered-flow-order',
    summary:
      'Route incoming Leads fairly by territory, company size, and active rep workload using round-robin distribution and fallback queues.',
    businessRequirement:
      'Assign every inbound marketing Lead within 2 minutes to the right regional sales team using weighted round-robin fairness while skipping reps on PTO or exceeding open-lead caps.',
    currentPain:
      'First-come-first-served queue grabbing leaves high-value Enterprise Leads cherry-picked while SMB leads go cold.',
    proposedArchitecture:
      'Store regional pool configs and rep weights in `Routing_Pool__c` and `Routing_Member__c` (tracking `Is_Available__c`, `Max_Open_Leads__c`, `Last_Assigned_At__c`). A bulkified `LeadRoutingService` locks eligible pool members (`ORDER BY Id FOR UPDATE`), assigns equitably, and falls back to a Regional Queue when everyone is unavailable.',
    implementationSteps: [
      { id: 's1', title: 'Model Routing Pools & Members', detail: 'Create metadata/custom objects tracking region, rep weight, availability toggle, and active load.' },
      { id: 's2', title: 'Implement Bulk Round-Robin', detail: 'Sort eligible members by `Last_Assigned_At__c ASC NULLS FIRST` and distribute a 200-lead batch evenly.' },
      { id: 's3', title: 'Protect Against Concurrent Races', detail: 'Lock pool member rows with `ORDER BY Id FOR UPDATE` so simultaneous web leads do not collide.' },
      { id: 's4', title: 'Add Fallback Queue & Reassignment Audit', detail: 'Route unmatched Leads to an Unassigned Queue and log routing reason on `Routing_Notes__c`.' },
    ],
    codeExample: {
      filename: 'RoundRobinPicker.cls',
      language: 'apex',
      source: `public with sharing class RoundRobinPicker {
    public static List<Id> assignCyclically(Integer leadCount, List<Id> activeRepIds, Id fallbackQueueId) {
        List<Id> owners = new List<Id>();
        if (activeRepIds.isEmpty()) {
            for (Integer i = 0; i < leadCount; i++) owners.add(fallbackQueueId);
            return owners;
        }
        for (Integer i = 0; i < leadCount; i++) {
            owners.add(activeRepIds[Math.mod(i, activeRepIds.size())]);
        }
        return owners;
    }
}`,
    },
    testingNotes: [
      'Test a 200-Lead burst across 3 active reps and 1 PTO rep—confirm equitable 67/67/66 split and zero assignments to the PTO rep.',
      'Test when zero reps are available and assert every Lead lands safely in the fallback Queue.',
    ],
    limitsAndPerformance:
      'Keep locked `FOR UPDATE` transactions short—compute scores in memory and update `Last_Assigned_At__c` once in bulk.',
    failureHandling:
      'If `UNABLE_TO_LOCK_ROW` occurs during high-velocity web-to-lead spikes, route transiently to a Queue for scheduled Queueable redistribution.',
    securityNotes:
      'Validate rep eligibility against `User.IsActive = true`; restrict routing pool administration to RevOps Permission Sets.',
    deploymentNotes:
      'Deploy schema, Apex service, test factory, and seed initial `Routing_Pool__c` records per environment post-deploy.',
    interviewDiscussion: [
      'How do you avoid race conditions when two Web-to-Lead requests assign simultaneously?',
      'When are standard Lead Assignment Rules sufficient vs. building custom round-robin Apex?',
    ],
  },
  {
    slug: 'contact-synchronisation-engine',
    title: 'Incremental Contact Synchronisation Engine',
    category: 'Integrations & Resilience',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Keep Contacts synchronized bidirectionally with an external marketing/ERP platform using Change Data Capture, MDM IDs, and echo suppression.',
    businessRequirement:
      'Propagate Contact email, phone, and opt-out changes to external systems within 1 minute while resolving conflicts safely and never triggering infinite sync loops.',
    currentPain:
      'Hourly full-table polling exhausts daily API limits and causes ping-pong overwrites when both systems edit the same Contact.',
    proposedArchitecture:
      'Enable **Change Data Capture (CDC)** on `Contact` for outbound incremental deltas. Ignore inbound echo events authored by the dedicated `Integration_Sync` user. Upsert inbound updates using unique `Master_Contact_Id__c` External ID and reconcile daily exceptions.',
    implementationSteps: [
      { id: 's1', title: 'Designate Dedicated Integration User', detail: 'Create a least-privilege API-only Integration User (`Sync_User`) to break echo loops unambiguously.' },
      { id: 's2', title: 'Enable Contact CDC Stream', detail: 'Turn on `ContactChangeEvent` and subscribe via gRPC Pub/Sub API persisting `ReplayId`.' },
      { id: 's3', title: 'Define Field Ownership Matrix', detail: 'Map authoritative writer per field (e.g., Marketing owns `HasOptedOutOfEmail`; CRM owns `Title`).' },
      { id: 's4', title: 'Handle Gap Events & Conflicts', detail: 'Trigger targeted REST fetch on `GAP_UPDATE` events and log unresolvable email conflicts.' },
    ],
    codeExample: {
      filename: 'ContactEchoFilter.cls',
      language: 'apex',
      source: `public with sharing class ContactEchoFilter {
    public static Boolean shouldPublishOutbound(Id lastModifiedById, Id integrationUserId) {
        // Suppress outbound sync events triggered by our own inbound integration writes
        return lastModifiedById != integrationUserId;
    }
}`,
    },
    testingNotes: [
      'Simulate updates from a Sales Rep (must publish outbound) vs. Integration User (must suppress echo).',
      'Test out-of-order timestamp arrival so older external updates never overwrite newer CRM edits.',
    ],
    limitsAndPerformance:
      'CDC streams push only changed records, cutting API polling overhead dramatically. Store `ReplayId` durably to recover across the 72-hour bus retention window.',
    failureHandling:
      'On `OVERFLOW` or `GAP_*` CDC notifications, fall back to a targeted `WHERE SystemModstamp >= :lastCheckpoint` REST catch-up query.',
    securityNotes:
      'Scope the Integration User Permission Set strictly to synced Contact fields—avoid exposing unrelated confidential objects.',
    deploymentNotes:
      'Enable CDC entity selection cleanly via Metadata API (`PlatformEventChannelMember`) and validate middleware `ReplayId` storage.',
    interviewDiscussion: [
      'How do you stop infinite ping-pong loops in bidirectional Salesforce integrations?',
      'What is a CDC `GAP_UPDATE` event and how should a subscriber respond to it?',
    ],
  },
  {
    slug: 'case-archiving-framework',
    title: 'Automated Case Archiving & Big Objects Framework',
    category: 'Data Management & LDV',
    level: 'ADVANCED',
    estimatedHours: 7,
    status: 'COMPLETE',
    simulationSceneId: 'batch-apex-timeline',
    summary:
      'Keep the live `Case` table lean and fast by copying closed Cases older than 24 months to Big Objects, verifying counts, and safely purging hot rows.',
    businessRequirement:
      'Retain 7 years of closed Case summaries for compliance while keeping active operational `Case` storage below 2 million rows and preserving read-only lookup for auditors.',
    currentPain:
      '12 million historical Cases inflate storage bills, push reports past timeouts, and trigger non-selective query exceptions.',
    proposedArchitecture:
      'A scheduled Batch Apex pipeline queries closed Cases older than 24 months, writes immutable copies to `Case_Archive__b` via `Database.insertImmediate()`, verifies zero failures per chunk, and **only then** deletes the archived source rows.',
    implementationSteps: [
      { id: 's1', title: 'Define Big Object Composite Index', detail: 'Design `Case_Archive__b` indexed left-to-right by `Account_Id__c`, `Closed_Date__c`, and `Case_Number__c`.' },
      { id: 's2', title: 'Implement Copy-Then-Verify Batch', detail: 'Call `Database.insertImmediate(archiveRows)` and inspect `Database.SaveResult` per record.' },
      { id: 's3', title: 'Delete Verified Hot Rows Only', detail: 'Delete *only* source `Case` IDs confirmed archived successfully—never blind-delete the whole scope.' },
      { id: 's4', title: 'Build Read-Only Auditor LWC', detail: 'Query `Case_Archive__b` using exact left-to-right index filters so support leads inspect history cleanly.' },
    ],
    codeExample: {
      language: 'apex',
      filename: 'CaseArchiveGuard.cls',
      source: `public with sharing class CaseArchiveGuard {
    public static Set<Id> verifiedIds(List<Id> sourceIds, List<Database.SaveResult> results) {
        Set<Id> ok = new Set<Id>();
        for (Integer i = 0; i < results.size(); i++) {
            if (results[i].isSuccess()) {
                ok.add(sourceIds[i]);
            }
        }
        return ok;
    }
}`,
    },
    testingNotes: [
      'Verify unverified/failed archive rows are **never** deleted from the live `Case` object.',
      'Include a GDPR/CCPA privacy deletion path using `Database.deleteImmediate()` for verified erasure requests.',
    ],
    limitsAndPerformance:
      'Use selective indexed `IsClosed = true AND ClosedDate < :cutoff` in `QueryLocator`. Lower batch scope if Case deletion cascades large child EmailMessage counts.',
    failureHandling:
      'Log failed archive keys to `Archive_Error__c` and rerun idempotently on the next scheduled cycle.',
    securityNotes:
      'Restrict `Case_Archive__b` read access to Auditor/Support Lead Permission Sets and keep permanent delete permissions strictly limited.',
    deploymentNotes:
      'Deploy Big Object definition and index metadata first, verify a small 10-row Sandbox pilot, then schedule weekly off-peak runs.',
    interviewDiscussion: [
      'Why must Big Object inserts use `Database.insertImmediate()` instead of standard `insert` DML?',
      'What happens if you try to filter a Big Object query on the 3rd index column without specifying the 1st?',
    ],
  },
];

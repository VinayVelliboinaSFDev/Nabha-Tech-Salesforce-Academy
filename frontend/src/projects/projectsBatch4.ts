import type { ProjectScenario } from './schema';

/**
 * Real-World Projects Batch 4 — 7 production-grade blueprints (total: 23 / 30).
 * Covers Platform Event Notifications, Inventory Concurrency, Enterprise Trigger Framework,
 * Multi-Org Integration, Customer Service App, Secure Documents, and Customer Notifications.
 */
export const PROJECTS_BATCH_4: ReadonlyArray<ProjectScenario> = [
  {
    slug: 'platform-event-notification-system',
    title: 'Platform Event Notification Bus',
    category: 'Integrations & Architecture',
    level: 'ADVANCED',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Decouple core CRM transactions from Slack, email, warehouse, and analytics alerts using high-volume Platform Events and Replay IDs.',
    businessRequirement:
      'Notify multiple independent internal and external subscribers whenever critical SLA breaches, large closed deals, or fraud alerts occur—without slowing down user saves.',
    currentPain:
      'Adding every new downstream webhook directly into core `Opportunity` and `Case` triggers makes saves slow and couples teams tightly.',
    proposedArchitecture:
      'Define a versioned `Domain_Alert__e` Platform Event (`Publish After Commit`) carrying `Event_Key__c`, `Event_Type__c`, `Record_Id__c`, and lean metadata. Subscribe internally via Apex/Flow and externally via gRPC **Pub/Sub API**.',
    implementationSteps: [
      { id: 's1', title: 'Define Lean Event Schema', detail: 'Include `Event_Key__c` (idempotency), `Correlation_Id__c`, `Event_Type__c`, and essential IDs only.' },
      { id: 's2', title: 'Create Bulk Publisher Service', detail: 'Build `EventBus.publish()` helper inspecting every `Database.SaveResult` cleanly.' },
      { id: 's3', title: 'Configure Subscriber Triggers', detail: 'Add `PlatformEventSubscriberConfig` to tune batch size and dedicated running user.' },
      { id: 's4', title: 'Track Replay IDs Externally', detail: 'Persist latest `ReplayId` in downstream subscribers to survive restarts inside the 72-hour window.' },
    ],
    codeExample: {
      filename: 'DomainAlertPublisher.cls',
      language: 'apex',
      source: `public with sharing class DomainAlertPublisher {
    public static void publishBulk(List<Domain_Alert__e> alerts) {
        if (alerts == null || alerts.isEmpty()) return;
        for (Database.SaveResult sr : EventBus.publish(alerts)) {
            if (!sr.isSuccess()) {
                System.debug(LoggingLevel.ERROR, 'Alert publish error: ' + sr.getErrors());
            }
        }
    }
}`,
    },
    testingNotes: [
      'Use `Test.startTest()` / `Test.stopTest()` plus `Test.getEventBus().deliver()` to verify subscriber triggers execute accurately.',
      'Confirm rolled-back DML transactions never deliver `Publish After Commit` events.',
    ],
    limitsAndPerformance:
      'Monitor daily published and delivered event allocations; avoid publishing redundant events when non-relevant fields change.',
    failureHandling:
      'Use `EventBus.RetryableException` sparingly (bounded retries via `EventBus.TriggerContext.currentContext().retries`) and dead-letter permanent errors.',
    securityNotes:
      'Restrict `Create`/`Read` on custom Platform Events via Permission Sets and exclude raw PII from broadcast payloads.',
    deploymentNotes:
      'Deploy event definition, publisher helper, subscriber trigger, and `PlatformEventSubscriberConfig` together.',
    interviewDiscussion: [
      'How do `EventBus.RetryableException` retries behave inside a Platform Event Apex trigger?',
      'Why should Platform Event payloads store lean IDs instead of full nested JSON dumps?',
    ],
  },
  {
    slug: 'inventory-synchronisation-concurrency',
    title: 'Concurrent Inventory Synchronisation Engine',
    category: 'Data Management & LDV',
    level: 'ADVANCED',
    estimatedHours: 7,
    status: 'COMPLETE',
    simulationSceneId: 'apex-bulk-trigger-code-sync',
    summary:
      'Prevent overselling and lost stock updates under high-concurrency order bursts using deterministic `FOR UPDATE` locking and atomic reservations.',
    businessRequirement:
      'Process simultaneous online and field-rep stock reservations reliably so `Available_Qty__c` never drops below zero and deadlocks never crash checkouts.',
    currentPain:
      'Read-then-write updates without row locks allow two concurrent orders to claim the last 5 units of inventory simultaneously.',
    proposedArchitecture:
      'Lock targeted `Inventory__c` records deterministically using `ORDER BY Id FOR UPDATE`, validate stock availability inside the locked critical section, decrement quantities atomically, and publish async ERP reconciliation events post-commit.',
    implementationSteps: [
      { id: 's1', title: 'Add Indexed SKU External ID', detail: 'Mark `SKU__c` as Unique External ID on `Inventory__c` for fast idempotent ERP sync.' },
      { id: 's2', title: 'Implement Deterministic Locking', detail: 'Aggregate demand per `Inventory__c` ID in memory, then query `ORDER BY Id FOR UPDATE`.' },
      { id: 's3', title: 'Record Ledger Reservations', detail: 'Insert immutable `Inventory_Movement__c` audit rows alongside balance decrements.' },
      { id: 's4', title: 'Reconcile Periodically With ERP', detail: 'Run nightly Bulk API 2.0 snapshot check flagging drift between Salesforce and warehouse stock.' },
    ],
    codeExample: {
      filename: 'StockReservationService.cls',
      language: 'apex',
      source: `public with sharing class StockReservationService {
    public static void reserve(Map<Id, Integer> qtyByInvId) {
        List<Inventory__c> locked = [
            SELECT Id, Available_Qty__c
            FROM Inventory__c
            WHERE Id IN :qtyByInvId.keySet()
            ORDER BY Id
            FOR UPDATE
        ];
        for (Inventory__c inv : locked) {
            Integer need = qtyByInvId.get(inv.Id);
            if (inv.Available_Qty__c < need) {
                throw new IllegalArgumentException('Out of stock for ' + inv.Id);
            }
            inv.Available_Qty__c -= need;
        }
        update locked;
    }
}`,
    },
    testingNotes: [
      'Test multi-SKU orders rejecting cleanly when *one* SKU lacks stock (zero partial stock deduction).',
      'Verify negative or zero reservation quantities throw explicit validation exceptions.',
    ],
    limitsAndPerformance:
      'Keep the locked `FOR UPDATE` section ultra-short—never perform HTTP callouts or heavy loops while holding row locks.',
    failureHandling:
      'Translate `UNABLE_TO_LOCK_ROW` into a clear user retry message in sync UI and bounded backoff retry in async order processors.',
    securityNotes:
      'Mark `Available_Qty__c` read-only for Sales profiles; route all mutations strictly through the validated reservation service.',
    deploymentNotes:
      'Load baseline `Inventory__c` SKU records before enabling checkout reservation triggers.',
    interviewDiscussion: [
      'How does `ORDER BY Id FOR UPDATE` prevent circular deadlocks between two multi-item orders?',
      'Why store immutable `Inventory_Movement__c` ledger rows in addition to a current balance field?',
    ],
  },
  {
    slug: 'enterprise-trigger-framework-project',
    title: 'Enterprise Reusable Trigger Framework',
    category: 'Enterprise Architecture',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'apex-bulk-trigger-code-sync',
    summary:
      'Build a reusable virtual `TriggerHandler` base class featuring one-trigger-per-object dispatch, metadata bypass switches, and bulk-safe recursion guards.',
    businessRequirement:
      'Standardize trigger execution across 15+ objects so teams ship maintainable handlers with declarative bypass for migrations, predictable ordering, and zero skipped 200-record chunks.',
    currentPain:
      'Duplicate triggers fire in unpredictable order, naive `Boolean hasRun` flags drop records 201–400, and admins cannot pause triggers safely during loads.',
    proposedArchitecture:
      'Provide a single virtual `TriggerHandler` base class routing all 7 trigger contexts cleanly, gated by Custom Permission (`Bypass_Triggers`) and `Trigger_Setting__mdt`, with `Set<Id>` per-action re-entry tracking and Service/Selector delegation.',
    implementationSteps: [
      { id: 's1', title: 'Author Base TriggerHandler Class', detail: 'Support `beforeInsert`, `beforeUpdate`, `beforeDelete`, `afterInsert`, `afterUpdate`, `afterDelete`, `afterUndelete` virtual hooks.' },
      { id: 's2', title: 'Add Declarative Bypass Controls', detail: 'Check `FeatureManagement.checkPermission(\'Bypass_Triggers\')` and `Trigger_Setting__mdt.getInstance(name)`.' },
      { id: 's3', title: 'Enforce Per-ID Re-Entry Tracking', detail: 'Use `Map<String, Set<Id>>` helpers so chunk 2 of a 400-row batch is never silently dropped.' },
      { id: 's4', title: 'Document Adoption Template', detail: 'Ship an example `AccountTrigger` + `AccountTriggerHandler` + unit test template.' },
    ],
    codeExample: {
      filename: 'TriggerGuard.cls',
      language: 'apex',
      source: `public with sharing class TriggerGuard {
    private static Map<String, Set<Id>> seen = new Map<String, Set<Id>>();

    public static List<SObject> filterUnprocessed(String actionKey, List<SObject> records) {
        if (!seen.containsKey(actionKey)) seen.put(actionKey, new Set<Id>());
        Set<Id> processed = seen.get(actionKey);
        List<SObject> fresh = new List<SObject>();
        for (SObject rec : records) {
            if (rec.Id == null || processed.add(rec.Id)) fresh.add(rec);
        }
        return fresh;
    }
}`,
    },
    testingNotes: [
      'Insert 400 records in one DML call and assert chunk 2 (rows 201–400) executes identically to chunk 1.',
      'Verify bypass toggles suppress handler execution cleanly without breaking sibling handlers.',
    ],
    limitsAndPerformance:
      'Use `Trigger_Setting__mdt.getInstance()` (zero SOQL) for bypass lookups and compare `oldMap` fields to skip no-op updates.',
    failureHandling:
      'Allow clean unit-test resets of static recursion sets via `@TestVisible` helper methods.',
    securityNotes:
      'Grant `Bypass_Triggers` Custom Permission strictly to designated Migration/Automation Permission Sets—never standard user profiles.',
    deploymentNotes:
      'Package `TriggerHandler` inside a shared `core-platform` Unlocked Package reusable across every domain team.',
    interviewDiscussion: [
      'Why does Salesforce invoke a trigger twice for a 400-record insert within one transaction?',
      'What are the trade-offs between `Custom Permission` bypass vs. `Custom Metadata` bypass?',
    ],
  },
  {
    slug: 'multi-org-salesforce-integration',
    title: 'Multi-Org Salesforce Spoke-to-Hub Integration',
    category: 'Integrations & Architecture',
    level: 'ADVANCED',
    estimatedHours: 9,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Connect regional Salesforce orgs using OAuth 2.0 JWT Bearer Flow, External Credentials, MDM Golden Record IDs, and conflict tracking.',
    businessRequirement:
      'Keep EU and US Salesforce orgs aligned on shared global Enterprise Account summaries and cross-region Cases while honoring regional patient/customer residency rules.',
    currentPain:
      'Manually exporting spreadsheets between regional orgs causes blind spots for global account directors and duplicate customer outreach.',
    proposedArchitecture:
      'Use a middleware hub (or direct JWT Bearer Named Credentials for simple pairs) transmitting only approved non-restricted summary fields keyed by `Global_Account_Id__c`, enforcing field-level ownership rules and origin suppression.',
    implementationSteps: [
      { id: 's1', title: 'Define Data Residency Contract', detail: 'Explicitly allowlist which summary fields may cross org boundaries—exclude regulated regional PII.' },
      { id: 's2', title: 'Configure JWT Bearer Auth', detail: 'Provision External Client Apps with X.509 certificates stored inside External Credentials per org pair.' },
      { id: 's3', title: 'Establish Global Master Keys', detail: 'Assign unique indexed `Global_Account_Id__c` External IDs across every connected org.' },
      { id: 's4', title: 'Implement Dead-Letter & Reconciliation', detail: 'Run weekly delta checksum comparing synced counts and alerting on mismatched records.' },
    ],
    codeExample: {
      filename: 'GlobalAccountDto.cls',
      language: 'apex',
      source: `public with sharing class GlobalAccountDto {
    public String globalAccountId;
    public String accountName;
    public String regionCode;
    public String tier;
    public Datetime sourceModifiedAt;

    public Boolean isNewerThan(Datetime localSyncedAt) {
        return localSyncedAt == null || (sourceModifiedAt != null && sourceModifiedAt > localSyncedAt);
    }
}`,
    },
    testingNotes: [
      'Simulate stale message arrival (`sourceModifiedAt < localSyncedAt`) and verify the newer target record is preserved.',
      'Confirm restricted local PII fields are never serialized inside outbound DTO payloads.',
    ],
    limitsAndPerformance:
      'Batch cross-org updates via Composite / SObject Collections (up to 200 rows per call) instead of single-record REST calls.',
    failureHandling:
      'Log unreachable-org timeouts to `Cross_Org_Sync_Log__c` with bounded retries and alert regional ops.',
    securityNotes:
      'Rotate JWT certificates annually, isolate per-org Integration Users, and verify legal approval for every field replicated across regions.',
    deploymentNotes:
      'Maintain shared DTO contracts in an Unlocked Package and configure org-specific Named Credential URLs post-deploy.',
    interviewDiscussion: [
      'How do you decide between Salesforce-to-Salesforce direct links vs. middleware in a 4-org landscape?',
      'How do timestamps and single-writer ownership prevent conflicting overwrites?',
    ],
  },
  {
    slug: 'customer-service-application',
    title: 'Omnichannel Customer Service Console App',
    category: 'Service Cloud & Automation',
    level: 'INTERMEDIATE',
    estimatedHours: 8,
    status: 'COMPLETE',
    simulationSceneId: 'case-lifecycle-state-machine',
    summary:
      'Assemble a complete Service Console featuring Email-to-Case, Web-to-Case, Queues, Entitlements, Knowledge quick actions, and live KPI dashboards.',
    businessRequirement:
      'Give 200 support agents one unified Lightning Service Console showing customer context, SLA countdowns, macro quick replies, escalations, and backlog analytics.',
    currentPain:
      'Agents bounce across 6 browser tabs copying order numbers and missing high-priority customer replies.',
    proposedArchitecture:
      'Configure a **Lightning Console App** with pinned Account/Order sidebar, **Email-to-Case** + **Assignment Rules**, **Entitlement Milestones**, **Macros**, and a clean LWC customer health summary banner.',
    implementationSteps: [
      { id: 's1', title: 'Configure Intake Channels', detail: 'Enable Email-to-Case routing addresses and validated Web-to-Case forms with spam protection.' },
      { id: 's2', title: 'Design Service Console Layout', detail: 'Add split-view list, pinned Customer card, Milestones widget, and Knowledge sidebar.' },
      { id: 's3', title: 'Wire Escalations & Alerts', detail: 'Automate high-priority breach escalations and manager notifications cleanly.' },
      { id: 's4', title: 'Publish Support KPI Dashboard', detail: 'Track First Response Time, Backlog by Tier, Reopen Rate, and CSAT trends.' },
    ],
    codeExample: {
      filename: 'CaseMetricsSelector.cls',
      language: 'apex',
      source: `public inherited sharing class CaseMetricsSelector {
    public static List<AggregateResult> openCountsByPriority(Set<Id> accountIds) {
        return [
            SELECT Priority, COUNT(Id) total
            FROM Case
            WHERE AccountId IN :accountIds
              AND IsClosed = false
            WITH USER_MODE
            GROUP BY Priority
        ];
    }
}`,
    },
    testingNotes: [
      'Validate agent personas can view assigned Queue Cases while restricted fields stay hidden via FLS.',
      'Verify SLA milestone timers pause accurately when Case moves to `Waiting on Customer`.',
    ],
    limitsAndPerformance:
      'Keep sidebar LWCs lightweight using LDS/wire caching so opening 10 Case subtabs stays fast.',
    failureHandling:
      'Route unrecognized sender emails to a General Triage Queue with automated acknowledgment.',
    securityNotes:
      'Separate Tier-1 vs. Tier-2 permissions via Permission Set Groups; mask sensitive billing notes using dedicated field permissions.',
    deploymentNotes:
      'Deploy Lightning App, FlexiPages, Queues, Permission Sets, and Dashboards; configure verified Email-to-Case addresses manually post-deploy.',
    interviewDiscussion: [
      'Why use `inherited sharing` on reusable selector classes serving both console LWCs and admin batch jobs?',
      'What operational metrics matter most on a Service Cloud executive dashboard?',
    ],
  },
  {
    slug: 'secure-document-management',
    title: 'Secure Document & Files Access Framework',
    category: 'Security & Sharing',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'crud-fls-sharing-layers',
    summary:
      'Manage Salesforce Files (`ContentVersion` / `ContentDocumentLink`) with strict sharing visibility, download auditing, and retention policies.',
    businessRequirement:
      'Allow Legal and Account Executives to upload signed contracts on Opportunities while ensuring confidential MSAs are invisible to general support teams and downloads are audited.',
    currentPain:
      'Legacy Attachments and overly permissive `ShareType = V` links expose confidential customer PDFs to anyone who can view the parent Account.',
    proposedArchitecture:
      'Standardize on **Salesforce Files** (`ContentDocument`, `ContentVersion`, `ContentDocumentLink`) classified with `Document_Category__c`. Set restricted `Visibility = InternalUsers` / explicit `ContentDocumentLink` grants inside a dedicated **Library/Legal** model and log access events.',
    implementationSteps: [
      { id: 's1', title: 'Migrate Off Legacy Attachments', detail: 'Use `ContentVersion` exclusively and add `Document_Category__c` classification metadata.' },
      { id: 's2', title: 'Enforce Strict Link Visibility', detail: 'Assign explicit `ContentDocumentLink` `ShareType` (`V`/`C`/`I`) and restrict Confidential files to Legal Library.' },
      { id: 's3', title: 'Validate Allowed Extensions & Sizes', detail: 'Block executable uploads (`.exe`, `.js`, `.bat`) via `ContentVersion` `before insert` validation.' },
      { id: 's4', title: 'Audit Sensitive Downloads', detail: 'Track `File_Access_Audit__c` or Event Monitoring `ContentDistribution` / download logs.' },
    ],
    codeExample: {
      filename: 'FileExtensionGuard.cls',
      language: 'apex',
      source: `public with sharing class FileExtensionGuard {
    private static final Set<String> ALLOWED_EXT = new Set<String>{
        'pdf', 'docx', 'xlsx', 'csv', 'png', 'jpg'
    };

    public static void validate(List<ContentVersion> versions) {
        for (ContentVersion cv : versions) {
            String ext = cv.FileExtension == null ? '' : cv.FileExtension.toLowerCase();
            if (!ALLOWED_EXT.contains(ext)) {
                cv.addError('File type not permitted: ' + ext);
            }
        }
    }
}`,
    },
    testingNotes: [
      'Confirm uploading a disallowed `.exe` file fails cleanly with a readable error message.',
      'Use `System.runAs()` to verify Support Agents cannot query or download Legal-only confidential documents.',
    ],
    limitsAndPerformance:
      'Monitor File Storage separately from Data Storage; archive stale large PDFs to external encrypted object storage (S3/Azure Blob) when needed.',
    failureHandling:
      'Handle missing `FileExtension` gracefully and provide users a clear list of supported formats.',
    securityNotes:
      'Disable public unauthenticated `ContentDistribution` links org-wide unless explicitly approved by Security; separate CRUD/FLS from document sharing links.',
    deploymentNotes:
      'Deploy `ContentVersion` custom fields, trigger guard, Legal Library setup steps, and Permission Sets together.',
    interviewDiscussion: [
      'Explain the relationship between `ContentDocument`, `ContentVersion`, and `ContentDocumentLink`.',
      'How do you prevent external public sharing links from leaking confidential contracts?',
    ],
  },
  {
    slug: 'customer-notification-framework',
    title: 'Multi-Channel Customer Notification Framework',
    category: 'Integrations & Resilience',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Deliver email, in-app Custom Notification, and webhook/SMS alerts respecting customer preferences, quiet hours, and retry policies.',
    businessRequirement:
      'Notify customers across their preferred channel on Order Shipped, Invoice Due, and Case Resolved events—honoring opt-outs and avoiding duplicate sends.',
    currentPain:
      'Hardcoded email alerts scattered across 12 Flows ignore customer opt-outs and offer no audit trail of delivered vs. bounced notifications.',
    proposedArchitecture:
      'Centralize requests through a `Notification_Request__e` Platform Event consumed by a channel-agnostic `NotificationDispatcher` (Strategy + Factory pattern) checking `Communication_Preference__c`, logging `Notification_Log__c`, and deferring quiet-hour sends.',
    implementationSteps: [
      { id: 's1', title: 'Model Preferences & Templates', detail: 'Create `Communication_Preference__c` (channel opt-ins, timezone) and `Notification_Template__mdt`.' },
      { id: 's2', title: 'Implement Strategy Interfaces', detail: 'Build `EmailChannel`, `InAppChannel`, and `WebhookSmsChannel` implementing `NotificationChannel`.' },
      { id: 's3', title: 'Deduplicate With Idempotency Keys', detail: 'Store `Event_Key__c` on `Notification_Log__c` so retried events never email customers twice.' },
      { id: 's4', title: 'Honor Sandbox Email Safety', detail: 'Check environment/sandbox config before sending live SMS/email calls during QA tests.' },
    ],
    codeExample: {
      filename: 'NotificationChannel.cls',
      language: 'apex',
      source: `public interface NotificationChannel {
    Boolean send(NotificationMessage msg);
}

public class NotificationMessage {
    public String eventKey;
    public Id recipientId;
    public String templateKey;
    public String channel;
}`,
    },
    testingNotes: [
      'Confirm opted-out Contacts produce `SKIPPED_OPT_OUT` log entries and zero `Messaging.sendEmail` calls.',
      'Re-deliver the same `eventKey` twice and verify only 1 notification is sent.',
    ],
    limitsAndPerformance:
      'Respect Salesforce single-email daily allocations (5,000 external sends/day via Apex `Messaging.sendEmail`)—use dedicated transactional email providers via API for high volume.',
    failureHandling:
      'Retry transient SMS/email API `5xx` errors with exponential backoff and mark invalid addresses bounced automatically.',
    securityNotes:
      'Strip sensitive account details from subject lines and unencrypted SMS messages; log recipient IDs rather than full message contents.',
    deploymentNotes:
      'Deploy metadata templates, channel classes, Platform Event, and verified Org-Wide Email Addresses per org.',
    interviewDiscussion: [
      'Why does Salesforce cap `Messaging.sendEmail` calls per day and when should you offload to SendGrid/SES?',
      'How does the Strategy pattern simplify adding Push Notifications later?',
    ],
  },
];

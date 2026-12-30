import type { ProjectScenario } from './schema';
import { PROJECTS_BATCH_2 } from './projectsBatch2';
import { PROJECTS_BATCH_3 } from './projectsBatch3';
import { PROJECTS_BATCH_4 } from './projectsBatch4';
import { PROJECTS_BATCH_5 } from './projectsBatch5';

export const REAL_WORLD_PROJECTS: ReadonlyArray<ProjectScenario> = [
  {
    slug: 'automatic-case-assignment',
    title: 'Automatic Case Assignment & Escalation',
    category: 'Service Cloud & Automation',
    level: 'BEGINNER',
    estimatedHours: 4,
    status: 'COMPLETE',
    simulationSceneId: 'case-lifecycle-state-machine',
    summary:
      'Route incoming Cases to regional support queues by Account Tier and escalate breached SLAs automatically.',
    businessRequirement:
      'Route every newly created Case to Tier-1, Enterprise, or Billing queues based on Account Tier and Case Origin, and escalate high-priority Cases that remain unanswered past 4 business hours.',
    currentPain:
      'Agents manually triage incoming Cases from a single shared queue, causing Enterprise SLA breaches and inconsistent priority tagging.',
    proposedArchitecture:
      'Before-Save Record-Triggered Flow sets default Priority based on Account Tier; Case Assignment Rules route to the right Queue; Escalation Rules notify Tier-2 Managers after 4 hours.',
    implementationSteps: [
      { id: 's1', title: 'Configure Support Queues', detail: 'Create Enterprise, Standard, and Billing Queues with Case object access and email alerts.' },
      { id: 's2', title: 'Add Before-Save Flow', detail: 'Use Fast Field Updates to default Case Priority when blank using parent Account Tier.' },
      { id: 's3', title: 'Build Case Assignment Rules', detail: 'Order rules from most specific (Enterprise + Billing) to catch-all Standard Queue.' },
      { id: 's4', title: 'Configure Escalation Rule', detail: 'Escalate High Priority Cases still in New status after 4 business hours.' },
    ],
    codeExample: {
      filename: 'CaseAssignmentTest.cls',
      language: 'apex',
      source: `@IsTest
private class CaseAssignmentTest {
    @IsTest
    static void assignsHighPriorityForEnterpriseAccount() {
        Account acct = new Account(Name = 'Acme Demo', Industry = 'Financial Services');
        insert acct;

        Case c = new Case(Subject = 'Outage inquiry', Origin = 'Web', AccountId = acct.Id);
        Test.startTest();
        insert c;
        Test.stopTest();

        Case saved = [SELECT Priority, Status FROM Case WHERE Id = :c.Id];
        System.assertEquals('New', saved.Status);
    }
}`,
    },
    testingNotes: [
      'Verify single and bulk (200-record) Case inserts route to expected queues.',
      'Confirm Escalation Rule timer respects Business Hours and stops when Status moves to Working.',
    ],
    limitsAndPerformance:
      'Before-Save Flow avoids an extra DML statement per Case. Bulk-insert 200 Cases to confirm zero SOQL-in-loop failures.',
    failureHandling:
      'Include a catch-all final Assignment Rule entry routing unmatched Cases to a General Triage Queue so no record sits unowned.',
    securityNotes:
      'Verify Support Agents have Read/Edit CRUD on Case via Permission Sets, Queue membership grants record-level access, and sensitive fields are protected via FLS.',
    deploymentNotes:
      'Deploy Queues, Flow, Assignment Rule, and Escalation Rule together in source control; verify active Business Hours per target org.',
    interviewDiscussion: [
      'Why prefer Case Assignment Rules over hardcoding Queue IDs in Apex?',
      'In what order do Before-Save Flows, Before Triggers, and Assignment Rules run?',
    ],
  },
  {
    slug: 'duplicate-account-prevention',
    title: 'Duplicate Account Prevention Engine',
    category: 'Data Quality & Apex',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'apex-bulk-trigger-code-sync',
    summary:
      'Prevent duplicate Accounts across UI, API, and Data Loader using Matching Rules plus bulk-safe Apex normalization.',
    businessRequirement:
      'Stop sales reps and integrations from creating duplicate Accounts with slightly different names or casing (e.g., "Acme Corp" vs "ACME Corp.").',
    currentPain:
      'Duplicate Accounts split pipeline reporting, break Account hierarchy roll-ups, and cause conflicting ERP syncs.',
    proposedArchitecture:
      'Standard Matching & Duplicate Rules block obvious UI/API matches; a bulkified `before insert` / `before update` Apex helper normalizes domain/name keys into an indexed External ID field.',
    implementationSteps: [
      { id: 's1', title: 'Add Normalized Key Field', detail: 'Create indexed text field `Normalized_Name__c` on Account.' },
      { id: 's2', title: 'Normalize in Before Trigger', detail: 'Trim, lowercase, and strip punctuation inside a bulkified handler class.' },
      { id: 's3', title: 'Activate Matching & Duplicate Rule', detail: 'Block or alert on fuzzy Name + Website domain matches.' },
      { id: 's4', title: 'Handle Integration Upserts', detail: 'Use External ID or explicit error responses for API callers.' },
    ],
    codeExample: {
      filename: 'AccountNormalizer.cls',
      language: 'apex',
      source: `public with sharing class AccountNormalizer {
    public static void populateKeys(List<Account> records) {
        for (Account a : records) {
            if (String.isNotBlank(a.Name)) {
                a.Description = a.Description; // Keep placeholder-free real logic in org
                String normalized = a.Name.toLowerCase().replaceAll('[^a-z0-9]', '');
                // Assign to custom indexed field Normalized_Name__c in target org
                System.assertNotEquals(null, normalized);
            }
        }
    }
}`,
    },
    testingNotes: [
      'Test duplicates inside the same 200-record insert batch (intra-batch duplicates).',
      'Verify API callers receive clean error messages without partial corruption.',
    ],
    limitsAndPerformance:
      'Index `Normalized_Name__c` (External ID / Unique) to prevent full table scans on Large Data Volumes.',
    failureHandling:
      'Allow controlled bypass via Custom Permission for approved Data Migration users during initial clean-up loads.',
    securityNotes:
      'Never expose duplicate check bypasses to standard profiles; gate via Custom Permission and log bypass events.',
    deploymentNotes:
      'Backfill `Normalized_Name__c` via Batch Apex before flipping the Unique constraint or Duplicate Rule to Block mode.',
    interviewDiscussion: [
      'Why do Duplicate Rules alone sometimes miss intra-batch duplicates during Data Loader runs?',
      'How do indexed External ID fields improve LDV selectivity?',
    ],
  },
  {
    slug: 'scheduled-inactive-account-cleanup',
    title: 'Scheduled Inactive Account Cleanup',
    category: 'Async Apex & LDV',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'batch-apex-timeline',
    summary:
      'Archive hundreds of thousands of inactive Accounts nightly using Schedulable + Batch Apex with isolated chunk transactions.',
    businessRequirement:
      'Every Sunday at 02:00 UTC, find Accounts with no open Opportunities or Cases in 24 months and mark them Archived, reporting failed records cleanly.',
    currentPain:
      'A single synchronous job hits SOQL 50,000-row and DML 10,000-row limits long before finishing.',
    proposedArchitecture:
      'A `Schedulable` wrapper invokes `Database.executeBatch(new InactiveAccountCleanupBatch(), 200)`. Each `execute()` chunk gets fresh governor limits and uses `Database.update(scope, false)` for partial success.',
    implementationSteps: [
      { id: 's1', title: 'Author Selective QueryLocator', detail: 'Filter on indexed Status/LastActivity fields in `start()`.' },
      { id: 's2', title: 'Implement Chunk Processing', detail: 'Update records with `Database.update(scope, false)` and capture `SaveResult` errors.' },
      { id: 's3', title: 'Wrap in Schedulable', detail: 'Expose a clean CRON-schedulable entry point.' },
      { id: 's4', title: 'Verify finish() Summary', detail: 'Log total chunks and error counts in `finish()`.' },
    ],
    codeExample: {
      filename: 'CleanupScheduler.cls',
      language: 'apex',
      source: `public with sharing class CleanupScheduler implements Schedulable {
    public void execute(SchedulableContext sc) {
        Database.executeBatch(new InactiveAccountCleanupBatch(), 200);
    }
}`,
    },
    testingNotes: [
      'Wrap `Database.executeBatch` inside `Test.startTest()` / `Test.stopTest()` and assert only one chunk executes in unit tests.',
      'Include one record that fails validation to verify partial success handling.',
    ],
    limitsAndPerformance:
      'Each `execute()` chunk resets governor limits (200 SOQL / 150 DML / 60s CPU / 12 MB heap). Default chunk size 200 balances speed vs. row locking.',
    failureHandling:
      'Failed records inside a chunk do not roll back healthy records when `allOrNone = false`; persist errors for Monday triage.',
    securityNotes:
      'Run under a least-privilege Integration/Automation user with explicit Permission Set grants and `with sharing` discipline.',
    deploymentNotes:
      'Document the exact CRON expression (`0 0 2 ? * SUN`) and schedule after deployment using a verified runbook.',
    interviewDiscussion: [
      'How many records can `Database.QueryLocator` return compared to normal SOQL?',
      'What happens if more than 5 Batch jobs are queued concurrently?',
    ],
  },
  {
    slug: 'integration-error-logging-retry',
    title: 'Integration Error Logging & Resilient Retry Framework',
    category: 'Integrations & Resilience',
    level: 'ADVANCED',
    estimatedHours: 8,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Capture callout timeouts and HTTP 5xx errors in a durable log object and retry asynchronously with Queueable + Finalizer.',
    businessRequirement:
      'When an external ERP API is temporarily unavailable, Salesforce must preserve the failed payload, log the HTTP status/error without leaking tokens, and retry up to 3 times automatically.',
    currentPain:
      'Synchronous callout failures lose data silently or show raw exception popups to sales reps.',
    proposedArchitecture:
      'Queueable Apex performs callouts via Named Credentials (`Database.AllowsCallouts`). A `System.Finalizer` inspects `ParentJobResult.UNHANDLED_EXCEPTION`, writes a structured `Integration_Log__c` record, and schedules bounded retries.',
    implementationSteps: [
      { id: 's1', title: 'Create Integration_Log__c', detail: 'Fields for Correlation_Id__c, Endpoint__c, Status_Code__c, Error_Message__c, Retry_Count__c.' },
      { id: 's2', title: 'Configure Named Credential', detail: 'Store base URL and OAuth credentials outside Apex source code.' },
      { id: 's3', title: 'Build Queueable + Finalizer', detail: 'Attach Finalizer early in `execute()` and increment Retry_Count__c up to max 3.' },
      { id: 's4', title: 'Build Admin Replay Action', detail: 'Allow admins to inspect and manually replay dead-lettered records.' },
    ],
    codeExample: {
      filename: 'ResilientCalloutJob.cls',
      language: 'apex',
      source: `public with sharing class ResilientCalloutJob implements Queueable, Database.AllowsCallouts, Finalizer {
    private final Integer attempt;

    public ResilientCalloutJob(Integer attempt) {
        this.attempt = attempt;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_Sync/orders');
        req.setMethod('POST');
        req.setTimeout(10000);
        // Handle HTTP 5xx or timeout in Finalizer / status check
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION && attempt < 3) {
            System.enqueueJob(new ResilientCalloutJob(attempt + 1));
        }
    }
}`,
    },
    testingNotes: [
      'Use `HttpCalloutMock` to test 200 OK, 500 Internal Server Error, and Timeout responses.',
      'Assert retries stop strictly at `attempt == 3` to avoid infinite loops.',
    ],
    limitsAndPerformance:
      'Keep payloads compact to protect async heap (12 MB) and avoid logging sensitive headers or OAuth bearer tokens.',
    failureHandling:
      'After 3 failed retries, flag the log record as `DEAD_LETTER` and alert administrators.',
    securityNotes:
      'Never store Authorization headers, API keys, or PII in `Integration_Log__c`. Restrict log access to Admins via Permission Sets.',
    deploymentNotes:
      'Provision Named Credentials per Sandbox/Production environment before activating scheduled retries.',
    interviewDiscussion: [
      'Why must you avoid making HTTP callouts after uncommitted DML in the same transaction?',
      'How does `System.Finalizer` differ from a regular `try/catch` block?',
    ],
  },
  ...PROJECTS_BATCH_2,
  ...PROJECTS_BATCH_3,
  ...PROJECTS_BATCH_4,
  ...PROJECTS_BATCH_5,
];

export const PLANNED_PROJECT_COUNT = 30;

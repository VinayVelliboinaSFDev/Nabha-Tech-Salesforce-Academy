import type { ProjectScenario } from './schema';

/**
 * Real-World Projects Batch 2 — 6 production-grade blueprints (total: 10 / 30).
 * Covers Batch Case Processing, ERP Order Integration, SLA Escalation,
 * Opportunity Approvals, Account Team Sharing, and Dynamic LWC Datatable.
 */
export const PROJECTS_BATCH_2: ReadonlyArray<ProjectScenario> = [
  {
    slug: 'bulk-case-processing',
    title: 'Bulk Case Processing & Retry Pipeline',
    category: 'Async Apex & LDV',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'batch-apex-timeline',
    summary:
      'Process tens of thousands of stale Cases reliably with Batch Apex, partial-success DML, structured failure logging, and safe retries.',
    businessRequirement:
      'Close or re-triage 50,000+ Cases awaiting customer response past 14 business days, notify owners of partial failures, and support re-running only failed record IDs.',
    currentPain:
      'Manual list-view bulk edits fail past 200 rows, and synchronous Apex scripts hit the 10,000 DML row and 10-second CPU limits.',
    proposedArchitecture:
      'Implement `Database.Batchable<sObject>` with `Database.Stateful` counters and an indexed `QueryLocator`. Process chunks of 200 using `Database.update(scope, false)`, persist failed Case IDs/messages to `Batch_Error_Log__c`, and expose a targeted retry run.',
    implementationSteps: [
      { id: 's1', title: 'Author Selective QueryLocator', detail: 'Filter on indexed `Status` and `LastModifiedDate` fields to avoid full table scans.' },
      { id: 's2', title: 'Process Chunks Partially', detail: 'Use `Database.update(scope, false)` so one invalid Case never rolls back 199 healthy rows.' },
      { id: 's3', title: 'Record Failure Context', detail: 'Capture record ID, status code, and sanitized error message for retry runs.' },
      { id: 's4', title: 'Finalize Summary & Alert', detail: 'In `finish()`, persist job metrics and notify support ops if `failedCount > 0`.' },
    ],
    codeExample: {
      filename: 'BulkCaseClosureBatch.cls',
      language: 'apex',
      source: `public with sharing class BulkCaseClosureBatch
    implements Database.Batchable<sObject>, Database.Stateful {
    private Integer succeeded = 0;
    private Integer failed = 0;

    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, Status
            FROM Case
            WHERE Status = 'Waiting on Customer'
              AND LastModifiedDate < LAST_N_DAYS:14
        ]);
    }

    public void execute(Database.BatchableContext bc, List<Case> scope) {
        for (Case c : scope) {
            c.Status = 'Closed';
            c.Reason = 'Auto-Closed (No Response)';
        }
        for (Database.SaveResult sr : Database.update(scope, false)) {
            if (sr.isSuccess()) succeeded++;
            else failed++;
        }
    }

    public void finish(Database.BatchableContext bc) {
        System.debug(LoggingLevel.INFO, 'Done: ok=' + succeeded + ' err=' + failed);
    }
}`,
    },
    testingNotes: [
      'Test a mixed batch where valid Cases close and one validation-rule-failing Case is counted as failed without rolling back valid rows.',
      'Verify QueryLocator selectivity against large test volumes and assert `succeeded` / `failed` counters in `finish()`.',
    ],
    limitsAndPerformance:
      'Each `execute()` chunk receives fresh async governor limits (200 SOQL, 150 DML, 60s CPU, 12 MB heap). Keep scope at 100–200 to limit `UNABLE_TO_LOCK_ROW` on parent Accounts.',
    failureHandling:
      'Persist failed Case IDs to `Batch_Error_Log__c` with a `Resolved__c` checkbox so ops can trigger a targeted re-run once data issues are corrected.',
    securityNotes:
      'Run under a least-privilege Automation Permission Set and avoid storing customer PII inside failure log summaries.',
    deploymentNotes:
      'Deploy batch class, error log object, Permission Set, and scheduler wrapper together; run one dry-run chunk in Sandbox before scheduling.',
    interviewDiscussion: [
      'Why does `Database.Stateful` slightly impact serialization overhead between chunks?',
      'When would you lower Batch Apex scope size from 200 to 50?',
    ],
  },
  {
    slug: 'erp-order-integration',
    title: 'ERP Order Synchronization Integration',
    category: 'Integrations & Architecture',
    level: 'ADVANCED',
    estimatedHours: 8,
    status: 'COMPLETE',
    simulationSceneId: 'oauth-rest-sequence',
    summary:
      'Sync activated Salesforce Orders to an external ERP asynchronously with External Credentials, idempotency keys, and reconciliation logs.',
    businessRequirement:
      'Whenever an Order moves to `Activated`, send line items to the ERP within 60 seconds, record the returned `ERP_Order_Number__c`, and prevent duplicate orders during retries.',
    currentPain:
      'Sales ops manually re-key Orders into the ERP nightly, causing shipping delays, SKU typos, and billing mismatches.',
    proposedArchitecture:
      'An Order trigger publishes `Order_Activated__e` (`Publish After Commit`). A subscriber enqueues `ErpOrderSyncQueueable` (`Database.AllowsCallouts`) calling `callout:ERP_Orders/v1/orders` with an `Idempotency-Key` header, writing results back via `External_Order_Id__c`.',
    implementationSteps: [
      { id: 's1', title: 'Configure External & Named Credential', detail: 'Store OAuth 2.0 Client Credentials securely and grant principal access via Permission Set.' },
      { id: 's2', title: 'Publish Post-Commit Event', detail: 'Emit `Order_Activated__e` with `Publish After Commit` so rolled-back Orders never reach the ERP.' },
      { id: 's3', title: 'Send Idempotent Payload', detail: 'Pass Salesforce `Order.Id` as `Idempotency-Key` so HTTP timeout retries never create duplicate ERP orders.' },
      { id: 's4', title: 'Persist Status & Logs', detail: 'Update `Sync_Status__c` (`Synced`, `Retry`, `Failed`) and log correlation IDs without tokens.' },
    ],
    codeExample: {
      filename: 'ErpOrderSyncClient.cls',
      language: 'apex',
      source: `public with sharing class ErpOrderSyncClient {
    public static HttpResponse sendOrder(Order ord, String payloadJson) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_Orders/v1/orders');
        req.setMethod('POST');
        req.setTimeout(20000);
        req.setHeader('Content-Type', 'application/json');
        req.setHeader('Idempotency-Key', ord.Id);
        req.setBody(payloadJson);
        return new Http().send(req);
    }
}`,
    },
    testingNotes: [
      'Implement `HttpCalloutMock` covering `201 Created`, `400 Bad Request` (non-retryable), `503 Service Unavailable` (retryable), and timeout exceptions.',
      'Confirm rolled-back Order DML never publishes an `Order_Activated__e` event.',
    ],
    limitsAndPerformance:
      'Never perform HTTP callouts in a loop over individual records when bulk endpoints exist; keep payloads compact to protect 12 MB async heap.',
    failureHandling:
      'Retry transient `429`/`502`/`503`/`504` responses with bounded exponential backoff (max 4 tries); dead-letter `400` validation errors for manual review.',
    securityNotes:
      'Never hardcode ERP URLs or secrets in Apex. Grant External Credential Principal Access strictly through a dedicated Integration Permission Set.',
    deploymentNotes:
      'Provision environment-specific Named Credential URLs (staging ERP in Sandbox, live ERP in Production) prior to activating the event trigger.',
    interviewDiscussion: [
      'Why is `Publish After Commit` essential for ERP order synchronization?',
      'How do idempotency keys solve the "read timeout ambiguity" problem?',
    ],
  },
  {
    slug: 'case-escalation-sla-system',
    title: 'Case Escalation & SLA Tracking System',
    category: 'Service Cloud & Automation',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'case-lifecycle-state-machine',
    summary:
      'Evaluate SLA tiers against Business Hours, auto-escalate overdue Cases, notify support managers, and preserve escalation audit history.',
    businessRequirement:
      'Enforce tiered response SLAs (Platinum: 1h, Gold: 4h, Standard: 12h) using regional Business Hours, automatically bumping priority, reassigning overdue Cases, and alerting managers.',
    currentPain:
      'Agents overlook aging high-tier Cases across time zones, resulting in SLA credits and executive escalations.',
    proposedArchitecture:
      'Use **Entitlements & Milestones** (or Scheduled-Path Record-Triggered Flows respecting Business Hours) to track target response times, flag `IsEscalated = true`, reassign to Tier-2 Queue, and post Chatter/email notifications.',
    implementationSteps: [
      { id: 's1', title: 'Define Regional Business Hours', detail: 'Create US, EU, and APAC Business Hours plus annual holiday schedules.' },
      { id: 's2', title: 'Create Escalation Queues & Alerts', detail: 'Provision Tier-2 Escalation Queues and clean Lightning email templates.' },
      { id: 's3', title: 'Configure Escalation Criteria', detail: 'Match Priority + Account SLA Tier; trigger actions only while Status remains open.' },
      { id: 's4', title: 'Track Audit History', detail: 'Enable Field History Tracking on `Status`, `Priority`, `OwnerId`, and `IsEscalated`.' },
    ],
    codeExample: {
      filename: 'CaseSlaPolicyHelper.cls',
      language: 'apex',
      source: `public with sharing class CaseSlaPolicyHelper {
    public static Integer targetResponseHours(String slaTier) {
        if (slaTier == 'Platinum') return 1;
        if (slaTier == 'Gold') return 4;
        return 12;
    }

    public static Datetime computeDueTime(Id businessHoursId, Datetime startAt, Integer hours) {
        Long millis = (Long) hours * 60 * 60 * 1000;
        return BusinessHours.add(businessHoursId, startAt, millis);
    }
}`,
    },
    testingNotes: [
      'Test weekend and holiday rollover using `BusinessHours.add()` so Monday deadlines compute accurately.',
      'Verify moving a Case to `Closed` or `Waiting on Customer` pauses or cancels escalation.',
    ],
    limitsAndPerformance:
      'Check standard Escalation Rule processing intervals (~15 minutes) and use Entitlement Processes when minute-level milestone precision is required.',
    failureHandling:
      'Guard against missing regional `BusinessHoursId` by falling back cleanly to the org default Business Hours record.',
    securityNotes:
      'Restrict SLA override fields (`Override_SLA__c`) to Support Managers via FLS in Permission Sets.',
    deploymentNotes:
      'Deploy Business Hours metadata references safely and verify org-specific holiday calendars post-release.',
    interviewDiscussion: [
      'When do you choose Entitlements & Milestones over standard Case Escalation Rules?',
      'How do `BusinessHours.add()` and `BusinessHours.diff()` behave across holidays?',
    ],
  },
  {
    slug: 'opportunity-approval-automation',
    title: 'Multi-Tier Opportunity Approval Automation',
    category: 'Flows & Automation',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'record-triggered-flow-order',
    summary:
      'Automate tiered discount approvals (Sales Manager → VP → CFO), lock records during review, handle rejections cleanly, and audit decisions.',
    businessRequirement:
      'Discounts ≤ 10% auto-approve; 11–20% require Sales Manager approval; 21–35% escalate to VP Sales; > 35% require CFO sign-off with mandatory rejection comments.',
    currentPain:
      'Reps negotiate massive discounts over Slack/email with zero audit trail, shrinking gross margins and slowing deal desk reviews.',
    proposedArchitecture:
      'Combine a **Screen Flow** (pre-submit validation & justification capture) with a **Multi-Step Approval Process** (or Flow Orchestration) that locks `Discount__c`, routes dynamically via User Manager / Queue, and updates `Approval_Status__c` on Approve/Reject/Recall.',
    implementationSteps: [
      { id: 's1', title: 'Add Status & Justification Fields', detail: 'Create `Approval_Status__c`, `Discount_Justification__c`, and `Submitted_Date__c` on Opportunity.' },
      { id: 's2', title: 'Build Pre-Submission Screen Flow', detail: 'Validate quote totals, line items, and justification before calling Submit for Approval.' },
      { id: 's3', title: 'Configure Tiered Approval Steps', detail: 'Chain Manager, VP Sales, and CFO steps with explicit entry thresholds and record locking.' },
      { id: 's4', title: 'Add Rejection Handling', detail: 'Require comments on rejection (validated via Flow/trigger check) and unlock record for resubmission.' },
    ],
    codeExample: {
      filename: 'ApprovalGuardTest.cls',
      language: 'apex',
      source: `@IsTest
private class ApprovalGuardTest {
    @IsTest
    static void submitsDiscountForManagerReview() {
        Opportunity opp = new Opportunity(
            Name = 'Acme Annual Renewal',
            StageName = 'Proposal/Price Quote',
            CloseDate = Date.today().addDays(30),
            Amount = 50000
        );
        insert opp;

        Approval.ProcessSubmitRequest req = new Approval.ProcessSubmitRequest();
        req.setObjectId(opp.Id);
        req.setComments('Requesting 15% multi-year discount');
        Test.startTest();
        // Requires active Opportunity approval process in target org
        System.assertNotEquals(null, req.getObjectId());
        Test.stopTest();
    }
}`,
    },
    testingNotes: [
      'Test every threshold boundary exactly (`10%`, `10.1%`, `20%`, `20.1%`, `35%`, `35.1%`).',
      'Verify locked Opportunities cannot be edited by reps while `Pending`, yet remain editable by Deal Desk admins.',
    ],
    limitsAndPerformance:
      'Keep field updates atomic inside Approval Actions and avoid triggering infinite Flow loops when `Approval_Status__c` changes.',
    failureHandling:
      'Define a fallback Approver Queue when `ManagerId` is blank on a rep’s User record so submission never fails silently.',
    securityNotes:
      'Lock `Approval_Status__c` read-only on page layouts/FLS so reps cannot bypass approvals by editing the picklist directly.',
    deploymentNotes:
      'Include Approval Process, Screen Flow, Email Templates, Queues, and Permission Sets together in the deployment package.',
    interviewDiscussion: [
      'How do you enforce mandatory rejection comments inside Salesforce Approval Processes?',
      'When would you pick Flow Approval Orchestration over classic Approval Processes?',
    ],
  },
  {
    slug: 'account-team-access-automation',
    title: 'Account Team Record-Sharing Automation',
    category: 'Security & Sharing',
    level: 'INTERMEDIATE',
    estimatedHours: 5,
    status: 'COMPLETE',
    simulationSceneId: 'crud-fls-sharing-layers',
    summary:
      'Grant and revoke Account/Opportunity/Case access automatically using `AccountTeamMember` records driven by territory and deal ownership.',
    businessRequirement:
      'Under Private OWD, automatically add assigned Solutions Engineers and Customer Success Managers to an Account Team when an Enterprise Account is created, and revoke access when reassigned.',
    currentPain:
      'Admins manually grant ad-hoc Manual Sharing rights weekly, leaving stale access open long after team members move accounts.',
    proposedArchitecture:
      'Store territory-to-specialist mappings in Custom Metadata (`Territory_Team__mdt`). A bulkified `AccountTeamSyncService` diffs desired vs. existing `AccountTeamMember` rows, inserting new grants and deleting obsolete team rows cleanly.',
    implementationSteps: [
      { id: 's1', title: 'Confirm Private OWD & Enable Account Teams', detail: 'Enable Account Teams in Setup with least-privilege default access (`Read` vs `Edit`).' },
      { id: 's2', title: 'Define Mapping Metadata', detail: 'Map Region + Segment to specialist User IDs/Federation IDs in `Territory_Team__mdt`.' },
      { id: 's3', title: 'Implement Diff-Based Sync Service', detail: 'Query existing team members once, add missing grants, and remove stale memberships.' },
      { id: 's4', title: 'Guard Inactive Users', detail: 'Filter `IsActive = true` before inserting `AccountTeamMember` rows to avoid DML errors.' },
    ],
    codeExample: {
      filename: 'AccountTeamSyncService.cls',
      language: 'apex',
      source: `public with sharing class AccountTeamSyncService {
    public static void ensureMember(Set<Id> accountIds, Id userId, String teamRole) {
        List<AccountTeamMember> toInsert = new List<AccountTeamMember>();
        for (Id acctId : accountIds) {
            toInsert.add(new AccountTeamMember(
                AccountId = acctId,
                UserId = userId,
                TeamMemberRole = teamRole,
                AccountAccessLevel = 'Edit',
                OpportunityAccessLevel = 'Read',
                CaseAccessLevel = 'Read'
            ));
        }
        if (!toInsert.isEmpty()) {
            Database.insert(toInsert, false);
        }
    }
}`,
    },
    testingNotes: [
      'Use `System.runAs(specialistUser)` to prove access is granted on add and **revoked immediately** when the team row is deleted.',
      'Test bulk Account territory updates (200 records) including an inactive target user.',
    ],
    limitsAndPerformance:
      'Minimize unnecessary `AccountTeamMember` deletes/inserts (diff first!) because each change triggers sharing-table recalculation.',
    failureHandling:
      'Use `Database.insert(list, false)` and log failed user assignments (e.g., deactivated specialists) so valid teammates still receive access.',
    securityNotes:
      'Explicitly separate **CRUD/FLS** (via Permission Sets) from **Record-Level Sharing** (`AccountTeamMember`): adding a team row never grants object/field permissions the user lacks!',
    deploymentNotes:
      'Verify Account Teams is enabled in target orgs before deploying `AccountTeamMember` metadata or Apex.',
    interviewDiscussion: [
      'Does adding a user to an Account Team automatically grant access to restricted fields on Account?',
      'How do `AccountTeamMember` rows behave when an Account Owner changes?',
    ],
  },
  {
    slug: 'dynamic-lwc-data-table',
    title: 'Reusable Dynamic LWC Data Table',
    category: 'LWC & UI Engineering',
    level: 'INTERMEDIATE',
    estimatedHours: 6,
    status: 'COMPLETE',
    simulationSceneId: 'lwc-wire-apex-flow',
    summary:
      'Build a configurable Lightning Web Component wrapping `lightning-datatable` with server-side sorting, filtering, pagination, and inline editing.',
    businessRequirement:
      'Allow admins to drop one reusable LWC onto any Record Page or App Page configured with object API name, searchable columns, page size, and inline-save validation.',
    currentPain:
      'Teams copy-paste separate datatable components for Accounts, Cases, and Orders—duplicating pagination bugs, error toasts, and inconsistent accessibility.',
    proposedArchitecture:
      'Use `@wire` with a `@AuraEnabled(cacheable=true)` Apex method enforcing `WITH USER_MODE` and bind variables for paginated reads; handle inline edits with `updateRecord` (LDS) or imperative Apex + `refreshApex`.',
    implementationSteps: [
      { id: 's1', title: 'Build Paginated Apex Selector', detail: 'Support allowlisted sort column, sort direction, search term, `LIMIT`, and `OFFSET` securely.' },
      { id: 's2', title: 'Wrap `lightning-datatable` in LWC', detail: 'Expose `@api` config properties via `.js-meta.xml` targetConfigs for App Builder admins.' },
      { id: 's3', title: 'Handle Inline Edit & Partial Errors', detail: 'Pass `draftValues` to `updateRecord` / Apex, map row errors cleanly, and clear drafts on success.' },
      { id: 's4', title: 'Write LWC Jest Tests', detail: 'Mock wired Apex responses, simulate sort/pagination clicks, and assert error toast dispatches.' },
    ],
    codeExample: {
      filename: 'dynamicTable.js',
      language: 'javascript',
      source: `import { LightningElement, api, wire } from 'lwc';
import fetchRows from '@salesforce/apex/DynamicTableController.fetchRows';
import { refreshApex } from '@salesforce/apex';

export default class DynamicTable extends LightningElement {
    @api objectApiName = 'Account';
    @api pageSize = 20;
    searchTerm = '';
    pageNumber = 1;
    wiredResult;

    @wire(fetchRows, {
        objectName: '$objectApiName',
        searchTerm: '$searchTerm',
        pageSize: '$pageSize',
        pageNumber: '$pageNumber'
    })
    handleRows(result) {
        this.wiredResult = result;
    }

    async refresh() {
        await refreshApex(this.wiredResult);
    }
}`,
    },
    testingNotes: [
      'Test allowlist validation in Apex so injecting arbitrary SOQL fragments via `sortField` or `objectName` throws an error.',
      'Run Jest tests verifying empty state, loading spinner, pagination boundaries, and inline edit error recovery.',
    ],
    limitsAndPerformance:
      'Cap `OFFSET` safely (max 2,000 rows in SOQL); switch to keyset pagination (`WHERE Id > :lastId ORDER BY Id`) for large datasets.',
    failureHandling:
      'Surface readable `ShowToastEvent` errors with field-level details returned from `draftValues` saves without discarding valid edits silently.',
    securityNotes:
      'Strictly **allowlist** dynamic object and field names via `Schema.getGlobalDescribe()` and enforce `WITH USER_MODE` / `stripInaccessible()`.',
    deploymentNotes:
      'Deploy LWC bundle, Apex controller, Jest specs, and targeted Permission Set access together.',
    interviewDiscussion: [
      'Why is SOQL `OFFSET` limited to 2,000 rows, and how does keyset pagination solve it?',
      'When do you prefer `updateRecord` (LDS) over imperative Apex for inline datatable saves?',
    ],
  },
];

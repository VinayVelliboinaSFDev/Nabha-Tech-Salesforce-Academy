import type { TrackCourse } from './types';

export const ADVANCED_APEX_COURSE: TrackCourse = {
  slug: 'advanced-apex',
  title: 'Advanced Apex',
  summary:
    'Master advanced OOP, asynchronous Apex (Future, Queueable, Batch, Schedulable, Finalizers), REST integrations, LWC, and Platform Events.',
  description:
    'Production-focused track organized into 3 modules covering polymorphic design, isolated async transactions, external APIs, LWC Apex integration, and event-driven architecture.',
  level: 'ADVANCED',
  isPublicSample: false,
  sortOrder: 3,
  modules: [
    {
      slug: 'advanced-apex-oop',
      title: '1. Advanced OOP',
      summary: 'Inheritance, polymorphism, abstract classes, interfaces, and typed wrapper DTO classes.',
      lessons: [
        {
          slug: 'advanced-oop-inheritance-interfaces-wrappers',
          title: 'Inheritance, Polymorphism, Abstract Classes, Interfaces & Wrapper Classes',
          summary: 'Build extensible Apex architectures with `virtual`/`override`, abstract base classes, interfaces, and clean Wrapper DTOs.',
          level: 'ADVANCED',
          estimatedMinutes: 25,
          isPublicSample: true,
          definition: 'Advanced OOP in Apex combines **inheritance** (`extends`), **polymorphism** (`virtual` / `override`), **abstract classes** (shared partial implementations), **interfaces** (contracts implemented across unrelated types via `implements`), and **Wrapper classes** (typed DTOs bundling related fields for LWC, JSON, or sorting).',
          simpleConcept: 'Think of an Interface as a standard wall outlet—any appliance (Tax Calculator, Payment Gateway) that matches the plug works interchangeably. A Wrapper class is a neat lunchbox packing fields from multiple objects together into one tidy payload.',
          businessUseCase: 'A global checkout engine implements a `DiscountStrategy` interface across `RegionalDiscount` and `PromoDiscount` classes and sends an `OrderSummaryWrapper` DTO (mixing Account, Order, and line items) directly to an LWC.',
          codeExample: {
            language: 'apex',
            title: 'Interface + Polymorphism + Wrapper DTO',
            source: `public interface DiscountStrategy {
    Decimal calculate(Decimal amount);
}

public with sharing class EnterpriseDiscount implements DiscountStrategy {
    public Decimal calculate(Decimal amount) {
        return (amount * 0.20).setScale(2, RoundingMode.HALF_UP);
    }
}

public class QuoteSummaryWrapper {
    @AuraEnabled public String accountName;
    @AuraEnabled public Decimal discountAmount;
    @AuraEnabled public Decimal netTotal;
}`,
          },
          behindTheScenes: 'An Apex class can extend only **one** parent class (single inheritance) but can implement **multiple** interfaces. `Comparable` enables custom sorting on `List.sort()` for Wrapper classes.',
          limitsAndSecurity: 'Validate dynamic `Type.forName()` strings against a trusted metadata allowlist before instantiating classes dynamically.',
          commonMistakes: [
            'Over-engineering a simple 5-line helper with unnecessary abstract hierarchies.',
            'Forgetting `@AuraEnabled` on Wrapper properties returned to LWC (causing empty JSON objects on screen).',
          ],
          bestPractices: [
            'Prefer interfaces for pluggable strategies and testable dependency injection.',
            'Keep Wrapper DTOs flat and explicit instead of exposing raw sObjects containing sensitive fields.',
          ],
          interviewQuestions: [
            {
              question: 'Compare abstract classes and interfaces in Apex.',
              answer: 'An abstract class can contain shared concrete methods and fields, but a class can extend only one. An interface declares method signatures only, and a class can implement multiple interfaces.',
            },
            {
              question: 'When should you create a Wrapper class in Salesforce?',
              answer: 'When combining data from multiple unrelated objects, adding UI-only flags (such as `isSelected`), deserializing external JSON APIs, or sorting custom structures with `Comparable`.',
            },
          ],
          handsOnExercise: 'Business requirement: Define a `ShippingRateStrategy` interface with `Decimal quote(Decimal weightKg)`, implement `GroundShipping` (`$2/kg`) and `ExpressShipping` (`$5/kg`), and return a `ShippingQuoteWrapper` containing `methodName` and `totalCost`. Assert both quotes for `weightKg = 10` equal `20.00` and `50.00`.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_interfaces.htm'],
        },
      ],
    },
    {
      slug: 'advanced-apex-async',
      title: '2. Asynchronous Apex',
      summary: 'Async vs sync limits, Future, Queueable, Batch, Schedulable, monitoring, and Transaction Finalizers.',
      lessons: [
        {
          slug: 'sync-vs-async-apex',
          title: 'Synchronous vs. Asynchronous Apex',
          summary: 'Choose the right execution model by user latency needs, transaction boundaries, and expanded async governor limits.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition: 'Synchronous Apex executes immediately while the caller waits (UI saves, triggers, controllers). Asynchronous Apex queues work to run later in a separate background transaction (`@future`, Queueable, Batch, Schedulable) with expanded governor limits.',
          simpleConcept: 'Synchronous is ordering coffee and standing at the counter until it is handed over. Asynchronous is placing an online order, getting a confirmation ticket, and picking it up when ready so the line keeps moving.',
          businessUseCase: 'Saving a Closed-Won Opportunity commits immediately for the rep while ERP order sync, PDF invoice creation, and welcome notifications run asynchronously with fresh governor limits.',
          behindTheScenes: 'Async Apex raises key per-transaction limits: **200 SOQL queries** (vs. 100 sync), **60,000 ms CPU** (vs. 10,000 ms), and **12 MB Heap** (vs. 6 MB).',
          limitsAndSecurity: 'Orgs receive **250,000 async executions per 24 hours** (or 200 × user licenses, whichever is greater). Background jobs still respect sharing rules declared on their Apex class.',
          commonMistakes: [
            'Running slow external callouts or massive rollups synchronously inside user-facing saves.',
            'Expecting async jobs to finish instantaneously without checking `AsyncApexJob` status.',
          ],
          bestPractices: [
            'Use async whenever users do not need an immediate result on screen.',
            'Monitor daily async execution usage to detect runaway retry loops early.',
          ],
          interviewQuestions: [
            {
              question: 'Compare key governor limits between Synchronous and Asynchronous Apex.',
              answer: 'Async doubles SOQL queries (200 vs 100), raises CPU time 6× (60s vs 10s), and doubles Heap size (12 MB vs 6 MB).',
            },
            {
              question: 'What happens to a transaction if an async job enqueued inside it belongs to a save that later rolls back?',
              answer: 'The queued async job is **not** dispatched—Salesforce rolls back job enqueue requests along with the enclosing database transaction.',
            },
          ],
          handsOnExercise: 'Business requirement: Classify three tasks (calculating an inline discount on screen, updating 50,000 inactive Accounts nightly, syncing a Closed-Won Order to an ERP) into Synchronous vs. exact Async Apex mechanism and justify each using latency and governor limits.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_async_overview.htm'],
        },
        {
          slug: 'future-methods-apex',
          title: 'Future Methods (@future)',
          summary: 'Run simple fire-and-forget background operations and resolve mixed-DML errors while recognizing Queueable alternatives.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition: 'A `@future` method is a `static void` method executing asynchronously in a separate transaction. It accepts only primitive types (or collections of primitives) and supports outbound HTTP callouts when annotated `@future(callout=true)`.',
          simpleConcept: 'A `@future` method is like dropping a quick reminder sticky note into a worker’s inbox—simple for one small standalone task, though it cannot hand back a tracking receipt or chain another note easily.',
          businessUseCase: 'Preventing `MIXED_DML_OPERATION` by creating a Portal `Contact` synchronously and assigning its `PermissionSetAssignment` inside a separate `@future` transaction.',
          codeExample: {
            language: 'apex',
            title: 'Resolving Mixed DML With @future',
            source: `public with sharing class UserAccessAsync {
    @future
    public static void assignPermissionSet(Id userId, Id permissionSetId) {
        insert new PermissionSetAssignment(
            AssigneeId = userId,
            PermissionSetId = permissionSetId
        );
    }
}`,
          },
          behindTheScenes: 'Salesforce requires primitive parameters (like `Set<Id>`) instead of full sObjects because database records might change between enqueue time and actual execution.',
          limitsAndSecurity: 'A synchronous transaction can invoke up to **50 `@future` calls**. Future methods cannot return a job ID, cannot call other `@future` methods, and cannot call `Database.executeBatch()`.',
          commonMistakes: [
            'Calling `@future` inside a `for` loop (quickly blows past the 50-call limit).',
            'Trying to pass a `List<Account>` directly into a `@future` parameter list.',
          ],
          bestPractices: [
            'Prefer **Queueable Apex** for new development whenever chaining, non-primitive inputs, or job monitoring IDs are needed.',
            'Always wrap `@future` tests in `Test.startTest()` / `Test.stopTest()`.',
          ],
          interviewQuestions: [
            {
              question: 'Why must `@future` methods be `static void` and accept only primitives?',
              answer: 'They run later in a separate context with no caller instance reference, and Salesforce avoids serializing stale sObjects—so you pass IDs/primitives and re-query fresh data.',
            },
            {
              question: 'What is `MIXED_DML_OPERATION` and how does `@future` resolve it?',
              answer: 'It occurs when updating setup objects (`User`, `PermissionSetAssignment`) and non-setup objects (`Account`, `Contact`) in one transaction. Separating one side into `@future` or Queueable isolates the DML transactions.',
            },
          ],
          handsOnExercise: 'Business requirement: Move a `PermissionSetAssignment` insert out of a Contact onboarding trigger helper into `UserAccessAsync.assignPermissionSet(Set<Id> userIds, Id psId)` (bulkified!), and verify inside `Test.startTest()`/`Test.stopTest()` that no `MIXED_DML_OPERATION` occurs.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_invoking_future_methods.htm'],
        },
        {
          slug: 'queueable-apex',
          title: 'Queueable Apex',
          summary: 'Build chainable background jobs accepting complex sObjects/DTOs, returning trackable job IDs, and supporting callouts.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'Queueable Apex implements the `Queueable` interface and runs asynchronously via `System.enqueueJob()`, returning an `Id` trackable in `AsyncApexJob`, accepting non-primitive constructor state, supporting job chaining, and allowing callouts with `Database.AllowsCallouts`.',
          simpleConcept: 'Think of Queueable as the upgraded version of `@future`: it gives you a tracking number (`Job Id`), carries whole object boxes (DTOs/sObjects), chains to the next step automatically, and supports retry delays.',
          businessUseCase: 'An ERP sync job receives a list of Order IDs, performs an outbound callout via Named Credential (`Database.AllowsCallouts`), and chains a delayed follow-up retry via `AsyncOptions.MinimumQueueableDelayInMinutes` on transient `503` failures.',
          codeExample: {
            language: 'apex',
            title: 'Queueable With Callout Support',
            source: `public with sharing class OrderSyncQueueable implements Queueable, Database.AllowsCallouts {
    private final Set<Id> orderIds;

    public OrderSyncQueueable(Set<Id> orderIds) {
        this.orderIds = orderIds;
    }

    public void execute(QueueableContext ctx) {
        if (orderIds.isEmpty()) return;
        // Perform bulk ERP callout using callout:ERP_Orders Named Credential
        System.debug('Syncing order count: ' + orderIds.size() + ' (Job ' + ctx.getJobId() + ')');
    }
}`,
          },
          behindTheScenes: 'Sync transactions may enqueue up to **50 Queueable jobs**; async transactions (like inside another Queueable `execute()`) may enqueue **1 child job**.',
          limitsAndSecurity: 'Use `AsyncOptions.MinimumQueueableDelayInMinutes` (0–10 min) for clean backoff retries, and `QueueableDuplicateSignature` to prevent stacking duplicate jobs.',
          commonMistakes: [
            'Calling `System.enqueueJob()` twice inside a single async `execute()` method.',
            'Forgetting `Database.AllowsCallouts` before invoking `Http.send()`.',
          ],
          bestPractices: [
            'Attach a `System.Finalizer` inside critical Queueables to handle uncatchable exceptions.',
            'Keep constructor payload sizes small to minimize async serialization overhead.',
          ],
          interviewQuestions: [
            {
              question: 'List three advantages of Queueable Apex over `@future` methods.',
              answer: '1) Returns a trackable `AsyncApexJob` ID, 2) accepts non-primitive constructor state (`sObject`/wrappers), and 3) supports job chaining, `AsyncOptions` delay, and `System.Finalizer`.',
            },
            {
              question: 'How many Queueable jobs can be enqueued inside an asynchronous transaction?',
              answer: 'Strictly **1** Queueable job from an async context (versus 50 from a synchronous transaction).',
            },
          ],
          handsOnExercise: 'Business requirement: Build `OrderSyncQueueable` accepting a `Set<Id> orderIds`, capturing `ctx.getJobId()`, and enqueue it once inside `Test.startTest()`/`Test.stopTest()`. Query `AsyncApexJob` afterward and assert `Status == "Completed"`.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_queueing_jobs.htm'],
        },
        {
          slug: 'batch-apex',
          title: 'Batch Apex',
          summary: 'Process up to 50 million records across isolated `execute()` chunk transactions using `Database.Batchable`.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 25,
          isPublicSample: false,
          definition: 'Batch Apex implements `Database.Batchable<sObject>` with three methods: `start()` (returns `QueryLocator` up to **50M rows** or `Iterable` up to 50k), `execute()` (processes one chunk with **fresh reset governor limits**), and `finish()` (post-processing summary or chaining).',
          simpleConcept: 'Instead of lifting 50,000 bricks in one impossible trip, Batch Apex loads 200 bricks onto a wheelbarrow at a time—giving you fresh stamina (reset governor limits) on every single trip.',
          businessUseCase: 'A monthly hygiene job marks 250,000 stale Accounts as `Inactive__c = true` using `Database.update(scope, false)` so a few validation failures never roll back healthy chunks.',
          codeExample: {
            language: 'apex',
            title: 'Stateful Partial-Success Batch Apex',
            source: `public with sharing class StaleAccountBatch
    implements Database.Batchable<sObject>, Database.Stateful {
    private Integer updatedCount = 0;
    private Integer errorCount = 0;

    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, Description FROM Account WHERE LastModifiedDate < LAST_N_DAYS:365
        ]);
    }

    public void execute(Database.BatchableContext bc, List<Account> scope) {
        for (Account acct : scope) {
            acct.Description = 'Reviewed inactive';
        }
        for (Database.SaveResult sr : Database.update(scope, false)) {
            if (sr.isSuccess()) updatedCount++;
            else errorCount++;
        }
    }

    public void finish(Database.BatchableContext bc) {
        System.debug('Batch complete. Updated=' + updatedCount + ', Errors=' + errorCount);
    }
}`,
          },
          behindTheScenes: 'Default scope size is **200** (valid range: **1–2,000**). Up to **5** Batch jobs run concurrently; up to **100** additional jobs wait in the **Apex Flex Queue** (`Holding`).',
          limitsAndSecurity: 'Only add `Database.Stateful` when you truly need counters/state across chunks—it serializes instance variables between every chunk. Always chain follow-up batches strictly from `finish()`.',
          commonMistakes: [
            'Inserting >200 test records in a Batch unit test with scope 200 (tests allow only **1 `execute()` chunk**!).',
            'Calling `Database.executeBatch()` inside `execute()` instead of `finish()`.',
          ],
          bestPractices: [
            'Use selective indexed filters in `start()` `QueryLocator`.',
            'Lower scope size (25–100) if chunks make callouts or hit parent row locks.',
          ],
          interviewQuestions: [
            {
              question: 'How many records can `Database.QueryLocator` return vs. `Iterable` in Batch Apex `start()`?',
              answer: '`QueryLocator` supports up to **50 million records**; `Iterable` is bound by normal synchronous SOQL limits (50,000 rows).',
            },
            {
              question: 'Do governor limits reset for every Batch `execute()` chunk?',
              answer: 'Yes—each `execute()` chunk runs as its own independent asynchronous transaction with fresh governor limits.',
            },
          ],
          handsOnExercise: 'Business requirement: Write a unit test for `StaleAccountBatch` creating 50 test Accounts (within a single scope chunk), invoking `Database.executeBatch(new StaleAccountBatch(), 200)` inside `Test.startTest()`/`Test.stopTest()`, and asserting `Description == "Reviewed inactive"` on updated rows.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm'],
        },
        {
          slug: 'schedulable-apex',
          title: 'Schedulable Apex',
          summary: 'Schedule recurring background jobs and Batch orchestration cleanly with `Schedulable` and Salesforce CRON expressions.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition: 'Schedulable Apex implements `Schedulable` (`execute(SchedulableContext sc)`) and registers recurring runs via `System.schedule(name, cronExpression, job)` using a 7-part CRON expression (`sec min hr dom mon dow year`).',
          simpleConcept: 'Think of Schedulable Apex as a reliable alarm clock that wakes up on your exact schedule—say every Sunday at 2:00 AM—and starts your Batch or Queueable job automatically.',
          businessUseCase: 'A `WeeklyCleanupScheduler` runs every Sunday at 02:00 UTC (`0 0 2 ? * SUN`) and launches `StaleAccountBatch` with scope `200`.',
          codeExample: {
            language: 'apex',
            title: 'Scheduled Wrapper Launching Batch Apex',
            source: `public with sharing class WeeklyCleanupScheduler implements Schedulable {
    public void execute(SchedulableContext sc) {
        Database.executeBatch(new StaleAccountBatch(), 200);
    }
}
// Register via Anonymous Apex or post-deploy script:
// System.schedule('Weekly Stale Cleanup', '0 0 2 ? * SUN', new WeeklyCleanupScheduler());`,
          },
          behindTheScenes: 'Salesforce caps orgs at **100 concurrent scheduled Apex jobs** tracked in the `CronTrigger` object.',
          limitsAndSecurity: 'A single Cron expression fires at most once per hour. Running every 15 minutes requires 4 offset schedules (`:00`, `:15`, `:30`, `:45`). Avoid calling heavy DML directly inside `Schedulable`—delegate to Batch or Queueable.',
          commonMistakes: [
            'Running scheduled jobs under a departing employee’s User instead of a dedicated Automation/Integration User.',
            'Forgetting to document scheduled CRON registrations as post-deploy runbook steps.',
          ],
          bestPractices: [
            'Keep `Schedulable` thin—one line launching a Batch or Queueable.',
            'Consolidate related nightly jobs into a single orchestrator schedule to conserve job slots.',
          ],
          interviewQuestions: [
            {
              question: 'How many scheduled Apex jobs can run concurrently in a Salesforce org?',
              answer: 'Up to **100 scheduled Apex jobs** concurrently.',
            },
            {
              question: 'How do you schedule an Apex job to execute every 15 minutes?',
              answer: 'Register four separate scheduled jobs offset at minutes `0`, `15`, `30`, and `45` (because a single Cron expression cannot fire more than once per hour).',
            },
          ],
          handsOnExercise: 'Business requirement: Write a valid Salesforce Cron expression running `WeeklyCleanupScheduler` every weekday morning at 06:30 (`0 30 6 ? * MON-FRI`) and write an `@IsTest` asserting `System.schedule()` returns a valid non-null `CronTrigger` ID.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_scheduler.htm'],
        },
        {
          slug: 'async-monitoring-finalizers',
          title: 'Async Monitoring & Transaction Finalizers',
          summary: 'Observe job progress with `AsyncApexJob`, manage Flex Queue, and catch uncatchable Queueable failures with `System.Finalizer`.',
          level: 'ADVANCED',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'Salesforce monitors background jobs via `AsyncApexJob` and Setup’s Apex Jobs / Flex Queue screens. **`System.Finalizer`** attaches to a Queueable job and executes in a **separate guaranteed follow-up transaction**—even if the parent Queueable hits an uncatchable `LimitException`.',
          simpleConcept: 'A `try/catch` block sits inside the airplane; if the engine explodes (`LimitException`), it cannot run. A `Finalizer` is the ground crew waiting outside who always inspects whether the flight succeeded and launches a safe recovery if it crashed.',
          businessUseCase: 'A Queueable ERP sync attaches `this` as a Finalizer. If an unexpected timeout or heap error kills attempt 1, the Finalizer inspects `ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION` and queues retry #2 (stopping cleanly at max 3 attempts).',
          codeExample: {
            language: 'apex',
            title: 'Queueable With Guaranteed System.Finalizer',
            source: `public with sharing class ResilientErpJob implements Queueable, Database.AllowsCallouts, Finalizer {
    private final Integer attempt;

    public ResilientErpJob(Integer attempt) {
        this.attempt = attempt;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        // Perform callout work here
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION && attempt < 3) {
            System.enqueueJob(new ResilientErpJob(attempt + 1));
        }
    }
}`,
          },
          behindTheScenes: 'Inside `Finalizer.execute(FinalizerContext ctx)`, inspect `ctx.getResult()` (`SUCCESS` vs. `UNHANDLED_EXCEPTION`), `ctx.getException()`, and `ctx.getAsyncApexJobId()` with fresh governor limits.',
          limitsAndSecurity: 'Always bound retries strictly (e.g., `attempt < 3`) and log sanitized error summaries—never authorization headers or PII.',
          commonMistakes: [
            'Enqueuing infinite retries inside a Finalizer when a permanent bug throws every run.',
            'Forgetting to call `System.attachFinalizer()` before throwing code executes.',
          ],
          bestPractices: [
            'Query `AsyncApexJob` (`Status`, `NumberOfErrors`, `ExtendedStatus`) in monitoring dashboards.',
            'Combine Finalizers with `AsyncOptions.MinimumQueueableDelayInMinutes` for backoff delays.',
          ],
          interviewQuestions: [
            {
              question: 'How does `System.Finalizer` differ from a normal `try/catch` block?',
              answer: 'A Finalizer runs in a **separate follow-up transaction** after the Queueable finishes, so it runs even when the parent crashes with an uncatchable `System.LimitException`.',
            },
            {
              question: 'Which standard object lets you monitor Batch, Queueable, and Future job status in SOQL?',
              answer: '`AsyncApexJob`, exposing `JobType`, `Status`, `JobItemsProcessed`, `TotalJobItems`, `NumberOfErrors`, and `ExtendedStatus`.',
            },
          ],
          handsOnExercise: 'Business requirement: Query failed `AsyncApexJob` records from the last 24 hours (`Status = \'Failed\'`) and update `ResilientErpJob` so retry #3 writes a dead-letter marker instead of enqueueing attempt #4.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_transaction_finalizers.htm'],
        },
      ],
    },
    {
      slug: 'advanced-apex-integration-ui',
      title: '3. Integration & Frontend Connection',
      summary: 'Outbound Apex REST callouts, inbound `@RestResource` services, LWC Apex integration, and Platform Events.',
      lessons: [
        {
          slug: 'apex-rest-callouts-outbound',
          title: 'Apex REST Callouts (Outbound)',
          summary: 'Make secure outbound HTTP requests with `HttpRequest`, Named Credentials, explicit timeouts, typed JSON parsing, and `HttpCalloutMock`.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'Outbound Apex REST callouts send HTTP requests using `Http`, `HttpRequest`, and `HttpResponse` routed through **Named Credentials + External Credentials** (`callout:...`), keeping URLs and OAuth secrets strictly outside source code.',
          simpleConcept: 'A Named Credential is a secure postal desk: your Apex code simply says "Send this JSON to `ERP_Orders`", and Salesforce attaches the real URL, token, and encryption behind the scenes.',
          businessUseCase: 'A `Queueable` implementing `Database.AllowsCallouts` sends confirmed orders to `callout:ERP_Orders/v1/orders` with an `Idempotency-Key`, verifies HTTP `2xx`, and parses the JSON response into a typed DTO.',
          codeExample: {
            language: 'apex',
            title: 'Secure Outbound Callout With Named Credential',
            source: `public with sharing class BillingClient {
    public static HttpResponse fetchInvoice(String invoiceId) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Billing_API/v1/invoices/' + EncodingUtil.urlEncode(invoiceId, 'UTF-8'));
        req.setMethod('GET');
        req.setTimeout(15000);
        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() != 200) {
            throw new CalloutException('Billing API HTTP ' + res.getStatusCode());
        }
        return res;
    }
}`,
          },
          behindTheScenes: 'You cannot execute a synchronous HTTP callout after uncommitted DML in the same transaction (`CalloutException: You have uncommitted work pending`). Make callouts before DML or offload to async.',
          limitsAndSecurity: 'Max **100 callouts per transaction**, **120 seconds cumulative timeout**, and **10 concurrent long-running (>5s) sync callouts org-wide**. Apex tests must mock callouts with `HttpCalloutMock`.',
          commonMistakes: [
            'Hardcoding endpoints or bearer tokens in Apex instead of Named/External Credentials.',
            'Forgetting `EncodingUtil.urlEncode()` for dynamic query or path parameters.',
          ],
          bestPractices: [
            'Isolate HTTP calls in dedicated client classes for clean `HttpCalloutMock` testing.',
            'Check HTTP status codes before deserializing JSON bodies.',
          ],
          interviewQuestions: [
            {
              question: 'Why must you implement `HttpCalloutMock` in Apex unit tests?',
              answer: 'Salesforce blocks live outbound HTTP callouts during test execution; mocks return deterministic success and error payloads safely.',
            },
            {
              question: 'What causes `System.CalloutException: You have uncommitted work pending`?',
              answer: 'Attempting an outbound HTTP callout after uncommitted DML (or `Database.setSavepoint()`) in the same transaction.',
            },
          ],
          handsOnExercise: 'Business requirement: Write an `HttpCalloutMock` class returning `200 OK` JSON for `BillingClient.fetchInvoice("INV-100")` and a second mock returning `503 Service Unavailable`. Assert the `200` path succeeds and the `503` path throws `CalloutException`.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_restful_http.htm'],
        },
        {
          slug: 'exposing-apex-rest-services',
          title: 'Exposing Apex REST Services (Inbound)',
          summary: 'Expose versioned custom REST APIs using `@RestResource`, explicit HTTP status codes, validation, and strict CRUD/FLS + sharing.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'Annotating a `global` Apex class with `@RestResource(urlMapping=...)` and methods with `@HttpGet`, `@HttpPost`, `@HttpPatch`, or `@HttpDelete` publishes a custom REST endpoint under `/services/apexrest/...`.',
          simpleConcept: 'While standard Salesforce REST APIs handle basic CRUD, `@RestResource` is a custom reception desk where external apps send one clean domain request and receive a tailored response and status code.',
          businessUseCase: 'A partner portal calls `GET /services/apexrest/v1/accounts/{id}` returning a minimal JSON DTO (`id`, `name`) with HTTP `200`, or `404` when missing—never leaking internal stack traces.',
          codeExample: {
            language: 'apex',
            title: 'Versioned Custom Apex REST Service',
            source: `@RestResource(urlMapping='/v1/accounts/*')
global with sharing class AccountApiService {
    @HttpGet
    global static void getById() {
        RestResponse res = RestContext.response;
        String idParam = RestContext.request.requestURI.substringAfterLast('/');
        List<Account> rows = [
            SELECT Id, Name FROM Account WHERE Id = :idParam WITH USER_MODE LIMIT 1
        ];
        if (rows.isEmpty()) {
            res.statusCode = 404;
            res.responseBody = Blob.valueOf('{"error":"NOT_FOUND"}');
            return;
        }
        res.statusCode = 200;
        res.addHeader('Content-Type', 'application/json');
        res.responseBody = Blob.valueOf(JSON.serialize(rows[0]));
    }
}`,
          },
          behindTheScenes: 'Unit tests populate `RestContext.request` and `RestContext.response` directly and invoke the annotated static method.',
          limitsAndSecurity: 'Custom `@RestResource` classes do **not** automatically enforce CRUD/FLS. Always declare `with sharing`, enforce `WITH USER_MODE`/`as user`, validate inputs, and never return raw stack traces.',
          commonMistakes: [
            'Deserializing untrusted JSON directly into an sObject without field allowlisting (mass-assignment risk).',
            'Omitting API version prefixes (`/v1/`) in `urlMapping`.',
          ],
          bestPractices: [
            'Delegate business logic to a Service class so REST handlers stay thin.',
            'Return accurate HTTP status codes (`200`, `201`, `400`, `404`, `409`).',
          ],
          interviewQuestions: [
            {
              question: 'How do you set custom HTTP status codes inside an `@RestResource` method?',
              answer: 'Assign `RestContext.response.statusCode` (for example `201` or `404`) and populate `responseBody` with sanitized JSON.',
            },
            {
              question: 'When should you build `@RestResource` instead of using standard Salesforce REST/Composite APIs?',
              answer: 'Only when complex multi-step server validation, custom orchestration, or specialized domain payloads cannot be handled cleanly by standard endpoints.',
            },
          ],
          handsOnExercise: 'Business requirement: Test `AccountApiService.getById()` with both a valid Account ID (assert `statusCode == 200` and JSON contains the Account name) and a non-existent ID (assert `statusCode == 404` and body equals `{"error":"NOT_FOUND"}`).',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_rest_intro.htm'],
        },
        {
          slug: 'apex-with-lwc',
          title: 'Apex with Lightning Web Components (LWC)',
          summary: 'Connect modern LWCs to Apex cleanly using `@AuraEnabled(cacheable=true)` `@wire`, imperative calls, `refreshApex`, and safe error messages.',
          level: 'INTERMEDIATE',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'LWCs invoke Apex via `@AuraEnabled` static methods in two modes: **reactive `@wire`** (requires `cacheable=true`, read-only, client-cached) and **imperative calls** (Promise-based, required for DML writes or user-clicked actions).',
          simpleConcept: 'Think of `@wire` as an automatic live subscription that refreshes whenever inputs change, while imperative Apex is pressing a button to perform an action right now (like saving a record).',
          businessUseCase: 'An Account Cases table reads open Cases via `@wire(getOpenCases, { accountId: \'$recordId\' })`, closes a selected Case imperatively via `closeCase()`, and calls `refreshApex()` on the saved wire wrapper.',
          codeExample: {
            language: 'apex',
            title: 'Cacheable Read + Imperative Write Apex Controller',
            source: `public with sharing class CaseWorkspaceController {
    @AuraEnabled(cacheable=true)
    public static List<Case> getOpenCases(Id accountId) {
        return [
            SELECT Id, CaseNumber, Subject, Priority, Status
            FROM Case
            WHERE AccountId = :accountId AND IsClosed = false
            WITH USER_MODE
            ORDER BY CreatedDate DESC
            LIMIT 50
        ];
    }

    @AuraEnabled
    public static void closeCase(Id caseId) {
        if (caseId == null) {
            throw new AuraHandledException('Case ID is required.');
        }
        update as user new Case(Id = caseId, Status = 'Closed');
    }
}`,
          },
          behindTheScenes: '`refreshApex()` only works when passed the **entire wired response object** (`this.wiredResult`), never destructured `{ data }`. After imperative DML, call `notifyRecordUpdateAvailable()` to refresh LDS caches.',
          limitsAndSecurity: 'Every `@AuraEnabled` method is a user-invocable API endpoint—always enforce `with sharing`, `WITH USER_MODE` / `as user`, and validate inputs. Throw `AuraHandledException` for friendly UI messages.',
          commonMistakes: [
            'Marking a DML-writing method `cacheable=true` (Salesforce rejects DML inside cacheable methods).',
            'Destructuring `data` before calling `refreshApex(data)` (silently fails).',
          ],
          bestPractices: [
            'Prefer Lightning Data Service (LDS) for simple single-record CRUD before writing custom Apex.',
            'Handle Apex errors defensively inside LWC with clear toast/inline messages.',
          ],
          interviewQuestions: [
            {
              question: 'When must you call Apex imperatively instead of using `@wire`?',
              answer: 'When executing DML (`insert`/`update`/`delete`), triggering non-cacheable actions, or invoking Apex explicitly inside an event handler like a button click.',
            },
            {
              question: 'Why does `refreshApex()` fail when you pass destructured `data`?',
              answer: 'It relies on internal wire metadata attached to the full response object `{ data, error }`; passing `data` alone strips that metadata.',
            },
          ],
          handsOnExercise: 'Business requirement: Build an `@IsTest` for `CaseWorkspaceController` verifying `getOpenCases(acctId)` returns only open Cases (excluding closed Cases) and `closeCase(caseId)` updates `Status` to `"Closed"`, while `closeCase(null)` throws `AuraHandledException`.',
          officialReferences: ['https://developer.salesforce.com/docs/platform/lwc/guide/apex.html'],
        },
        {
          slug: 'platform-events-apex',
          title: 'Platform Events & Apex',
          summary: 'Publish and subscribe to decoupled domain events with `EventBus.publish()`, `Publish After Commit`, and Replay IDs.',
          level: 'ADVANCED',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition: 'Platform Events (`__e`) provide an asynchronous publish-subscribe bus inside Salesforce. Apex publishes immutable messages via `EventBus.publish()` and consumes them in separate async transactions via `after insert` Platform Event triggers or external gRPC Pub/Sub API clients.',
          simpleConcept: 'Think of Platform Events like a radio broadcast: the Order system announces "Order #1042 Confirmed!" once, and ERP, Warehouse, and Analytics listeners tune in independently without changing the Order trigger.',
          businessUseCase: 'Publishing `Order_Confirmed__e` (`Publish After Commit`) notifies external fulfillment systems cleanly, while `Error_Log__e` (`Publish Immediately`) persists diagnostic logs even when a business transaction rolls back.',
          codeExample: {
            language: 'apex',
            title: 'Bulk-Safe Platform Event Publisher',
            source: `public with sharing class OrderEventService {
    public static void publishConfirmed(List<Order> orders) {
        List<Order_Confirmed__e> events = new List<Order_Confirmed__e>();
        for (Order ord : orders) {
            events.add(new Order_Confirmed__e(Order_Id__c = ord.Id));
        }
        if (events.isEmpty()) return;
        for (Database.SaveResult sr : EventBus.publish(events)) {
            if (!sr.isSuccess()) {
                System.debug(LoggingLevel.ERROR, 'Publish failed: ' + sr.getErrors());
            }
        }
    }
}`,
          },
          behindTheScenes: 'Event subscribers run asynchronously (as Automated Process user by default, configurable via `PlatformEventSubscriberConfig`) with completely reset governor limits. Events remain replayable for **72 hours**.',
          limitsAndSecurity: 'Delivery semantics are **at-least-once**—subscribers must handle duplicate deliveries idempotently using a deterministic correlation/event key.',
          commonMistakes: [
            'Using `Publish Immediately` for business events, sending ghost events from rolled-back DML.',
            'Forgetting `Test.getEventBus().deliver()` inside Apex tests when verifying subscriber triggers.',
          ],
          bestPractices: [
            'Keep payloads lean (record IDs + event key) instead of large serialized JSON blobs.',
            'Use `Publish Immediately` specifically for audit/error logging surviving rollbacks.',
          ],
          interviewQuestions: [
            {
              question: 'Compare `Publish After Commit` vs. `Publish Immediately` on Platform Events.',
              answer: '`Publish After Commit` publishes only if the transaction succeeds (business events). `Publish Immediately` publishes right away even if the transaction later rolls back (error logging).',
            },
            {
              question: 'How long are high-volume Platform Events retained on the event bus for replay?',
              answer: 'Up to **72 hours** via their `ReplayId`.',
            },
          ],
          handsOnExercise: 'Business requirement: Write a bulk-safe `publishConfirmed()` publisher plus an `@IsTest` invoking `Test.startTest()`, calling `publishConfirmed()` for 5 Orders, calling `Test.getEventBus().deliver()` inside `Test.stopTest()`, and asserting zero publish failures.',
          officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.platform_events.meta/platform_events/platform_events_intro.htm'],
        },
      ],
    },
  ],
};

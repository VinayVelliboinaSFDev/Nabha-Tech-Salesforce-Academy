import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 7 — Module 3 (Async Apex, Part 1 of 2):
 * 5 complete, reviewed lessons. Total honest count after Batch 7: 35 / 120.
 */
export const BATCH_7_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'async-apex-comparison-matrix',
    moduleNumber: 3,
    title: 'Choosing Future vs Queueable vs Batch vs Scheduled',
    summary:
      'Use a clear architectural decision matrix to pick between `@future`, Queueable Apex, Batch Apex, and Scheduled Apex.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'Salesforce offers four primary asynchronous Apex mechanisms—`@future`, Queueable Apex, Batch Apex, and Scheduled Apex—each executing in its own background transaction with higher governor limits (200 SOQL, 60s CPU, 12 MB heap).',
    whyNeeded:
      'Choosing the wrong async tool creates brittle workarounds—for example, forcing 100,000 records into a single Queueable instead of Batch Apex, or using `@future` when you need job chaining and non-primitive inputs.',
    businessUseCase:
      'A solutions team assigns nightly 50,000-record invoice cleanup to Batch Apex, webhook retry orchestration to Queueable + Finalizer, and cron triggering to Scheduled Apex.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose `@future` only for legacy/simple primitive calls',
        explanation:
          'Static void methods accepting primitives only; cannot return job ID or chain.',
      },
      {
        stepNumber: 2,
        title: 'Prefer Queueable for modern async & callouts',
        explanation:
          'Supports SObjects/wrappers, returns a job ID, chains jobs, and attaches `System.Finalizer`.',
      },
      {
        stepNumber: 3,
        title: 'Choose Batch Apex for large volumes (up to 50M rows)',
        explanation:
          'Chunks records into independent `execute()` transactions with reset governor limits.',
      },
      {
        stepNumber: 4,
        title: 'Use Scheduled Apex for recurring time-based runs',
        explanation:
          'Kicks off Batch or Queueable jobs on CRON schedules.',
      },
    ],
    realWorldApplication:
      'In modern Salesforce projects, **Queueable Apex** has largely replaced `@future` for new development because of job tracking, chaining, and Finalizer recovery.',
    behindTheScenes:
      'Each async execution waits in Salesforce’s background queue (Flex Queue for holding Batch jobs) and commits inside an independent transaction completely decoupled from the user’s UI thread.',
    limitsAndSecurity:
      'Async Apex runs in **system context** unless you explicitly enforce `with sharing` / `WITH USER_MODE`. Async transaction limits: 200 SOQL queries, 150 DML statements, 60,000 ms CPU time, 12 MB heap.',
    commonMistakes: [
      'Calling `@future` inside a loop or from another `@future` method.',
      'Using Queueable without Batch when processing tens of thousands of records.',
      'Hardcoding heavy DML directly inside `Schedulable.execute()` instead of calling Batch.',
    ],
    bestPractices: [
      'Default to Queueable + `System.Finalizer` over `@future` for new single-job async work.',
      'Use `Database.Batchable` for large datasets needing chunked limit resets.',
      'Always monitor `AsyncApexJob` status in production.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'When should you choose Queueable Apex instead of `@future`?',
        answer:
          'When you need non-primitive parameters (SObjects/custom classes), a job ID for monitoring, job chaining, or `System.Finalizer` error recovery.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which async tool supports querying up to 50 million records?',
        answer:
          'Batch Apex using `Database.QueryLocator` in `start()`.',
      },
    ],
    handsOnExercise:
      'Classify 4 real requirements (1-time primitive callout, chained ERP sync with retry, 2M-record archival, nightly 2 AM trigger) into the right async Apex mechanism.',
    knowledgeCheck: {
      question: 'Which async Apex mechanism supports BOTH non-primitive parameters AND job chaining?',
      options: ['@future', 'Queueable Apex', 'Workflow Outbound Message', 'Validation Rule'],
      correctIndex: 1,
      explanation:
        'Queueable Apex accepts SObjects/custom types, returns a job ID, supports chaining, and pairs with `System.Finalizer`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_async_overview.htm',
      ],
    },
  },
  {
    slug: 'future-methods-limitations',
    moduleNumber: 3,
    title: '@future Methods & Mixed DML Workarounds',
    summary:
      'Understand `@future` method constraints, `callout=true`, and how separating setup vs. non-setup DML solves `MIXED_DML_OPERATION`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'An `@future` method runs a static `void` method asynchronously in a separate transaction. It accepts only primitive data types (or collections of primitives) and is commonly known for solving `MIXED_DML_OPERATION` errors between setup objects (`User`, `Group`) and non-setup objects (`Account`, `Contact`).',
    whyNeeded:
      'Updating a `User` and an `Account` inside the same transaction triggers `MIXED_DML_OPERATION`. Moving one operation into an `@future` (or Queueable) transaction separates them cleanly.',
    businessUseCase:
      'When provisioning a new Partner Portal `User`, a service inserts the `Contact` synchronously and calls an `@future` method to assign a `PermissionSetAssignment` (setup object) asynchronously.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Declare `global/public static void` with `@future`',
        explanation:
          'Add `(callout=true)` if the method performs HTTP callouts.',
      },
      {
        stepNumber: 2,
        title: 'Pass IDs instead of SObjects',
        explanation:
          'Because `@future` forbids SObjects, pass `Set<Id>` and re-query the latest committed records inside the async method.',
      },
      {
        stepNumber: 3,
        title: 'Isolate setup vs. non-setup DML',
        explanation:
          'Never mix `User`/`PermissionSetAssignment` DML with `Account`/`Contact` DML in the same transaction.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Separating Setup DML with @future',
      source: `public with sharing class UserProvisioningService {
    @future
    public static void assignDefaultPermSet(Set<Id> userIds, Id permSetId) {
        List<PermissionSetAssignment> assignments = new List<PermissionSetAssignment>();
        for (Id userId : userIds) {
            assignments.add(new PermissionSetAssignment(
                AssigneeId = userId,
                PermissionSetId = permSetId
            ));
        }
        Database.insert(assignments, false);
    }
}`,
    },
    realWorldApplication:
      'For new implementations, prefer Queueable Apex to resolve Mixed DML because you get a job ID and Finalizer recovery.',
    behindTheScenes:
      'Salesforce serializes primitive arguments and executes the method when async worker capacity is available—records might change between enqueue time and execution time.',
    limitsAndSecurity:
      'Maximum **50 `@future` calls** per synchronous transaction. Cannot be called from another `@future` method or from Batch `execute()`.',
    commonMistakes: [
      'Passing `List<Account>` directly to an `@future` method (compile error!).',
      'Calling an `@future` method inside a loop.',
      'Assuming `@future` runs in exact FIFO order (it does not guarantee ordering).',
    ],
    bestPractices: [
      'Pass `Set<Id>` and re-query inside the async method.',
      'Prefer Queueable Apex for new projects unless maintaining legacy `@future` code.',
      'Test with `Test.startTest()` and `Test.stopTest()`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why cannot you pass SObjects directly into an `@future` method?',
        answer:
          'Because SObject values can become stale between the time the method is queued and when it actually runs asynchronously; Salesforce restricts `@future` arguments to primitives and collections of primitives.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What causes `MIXED_DML_OPERATION` and how do you fix it?',
        answer:
          'Performing DML on setup objects (`User`, `Group`, `PermissionSetAssignment`) and non-setup objects (`Account`, `Contact`) in the same transaction. Separate them using `@future`, Queueable, or `System.runAs()` in tests.',
      },
    ],
    handsOnExercise:
      'Refactor a method that inserts a `Contact` and a `PermissionSetAssignment` sequentially so the setup DML runs safely inside an async boundary.',
    knowledgeCheck: {
      question: 'Which error occurs when inserting both a `User` and an `Account` in the same transaction?',
      options: ['LIMIT_EXCEPTION', 'MIXED_DML_OPERATION', 'FIELD_CUSTOM_VALIDATION_EXCEPTION', 'UNABLE_TO_LOCK_ROW'],
      correctIndex: 1,
      explanation:
        'Combining setup-object DML (`User`) with non-setup-object DML (`Account`) in one transaction throws `MIXED_DML_OPERATION`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_invoking_future_methods.htm',
      ],
    },
  },
  {
    slug: 'transaction-finalizers-retries',
    moduleNumber: 3,
    title: 'System.Finalizer & Resilient Retry Patterns',
    summary:
      'Attach Transaction Finalizers to Queueable Apex jobs so recovery logic runs automatically even after unhandled exceptions or `LimitException`.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: true,
    conceptDefinition:
      'A Transaction Finalizer (`System.Finalizer`) is an async recovery callback attached to a Queueable job via `System.attachFinalizer(this)`. Immediately after the parent Queueable succeeds or fails—even on an **uncatchable `LimitException`**—Salesforce invokes the Finalizer in its **own fresh transaction**.',
    whyNeeded:
      'Standard `try/catch` blocks cannot catch `LimitException` or fatal heap/CPU timeouts, leaving integration records stuck in `Processing` forever.',
    businessUseCase:
      'When a payment-sync Queueable times out or hits a CPU limit, its attached Finalizer inspects `ctx.getResult()`, logs the exception, and safely re-enqueues a retry up to a max attempt counter.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Implement both `Queueable` and `Finalizer`',
        explanation:
          'You can implement both interfaces on the same class or separate them cleanly.',
      },
      {
        stepNumber: 2,
        title: 'Attach early in `execute(QueueableContext)`',
        explanation:
          'Call `System.attachFinalizer(this)` right at the start of `execute()` so even early failures trigger recovery.',
      },
      {
        stepNumber: 3,
        title: 'Branch on `ctx.getResult()` with a retry cap',
        explanation:
          'Check `ParentJobResult.SUCCESS` vs. `ParentJobResult.UNHANDLED_EXCEPTION` and cap retries to prevent infinite loops.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Queueable with System.Finalizer Recovery',
      source: `public with sharing class ErpSyncQueueable implements Queueable, Finalizer {
    private final Id recordId;
    private final Integer attempt;

    public ErpSyncQueueable(Id recordId, Integer attempt) {
        this.recordId = recordId;
        this.attempt = attempt;
    }

    public void execute(QueueableContext context) {
        System.attachFinalizer(this);
        // Perform ERP sync work here
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION && attempt < 3) {
            System.enqueueJob(new ErpSyncQueueable(recordId, attempt + 1));
        }
    }
}`,
    },
    realWorldApplication:
      'Always log `ctx.getException().getMessage()` and `ctx.getAsyncApexJobId()` so support teams can correlate retries with Salesforce Apex Jobs.',
    behindTheScenes:
      'The Finalizer executes asynchronously in a brand-new transaction with reset governor limits (including fresh DML and callout allowances).',
    limitsAndSecurity:
      'A Queueable job can attach **only one** Finalizer instance, and a Finalizer can enqueue at most **one** follow-up Queueable job.',
    commonMistakes: [
      'Attaching the Finalizer at the *end* of `execute()` after code that might throw.',
      'Re-enqueuing unconditionally on failure with no max retry count (infinite loop!).',
      'Assuming the Finalizer shares uncommitted DML with the failed parent job (it does not).',
    ],
    bestPractices: [
      'Always call `System.attachFinalizer(this)` on line 1 of `execute()`.',
      'Include an explicit `attempt` counter and dead-letter alert when retries are exhausted.',
      'Use `Test.startTest()`/`Test.stopTest()` to verify both success and failure Finalizer paths.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What major failure mode can `System.Finalizer` handle that `try/catch` cannot?',
        answer:
          'Unhandled `System.LimitException` failures (such as CPU timeout or heap overflow). Because the Finalizer runs in its own fresh transaction, it can still log the failure or enqueue a retry.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'How many Finalizers can be attached to a single Queueable job?',
        answer:
          'Exactly one Finalizer can be attached per Queueable job execution.',
      },
    ],
    handsOnExercise:
      'Extend `ErpSyncQueueable` to write a failure log record to `Integration_Log__c` when `attempt == 3` and the parent job still fails.',
    knowledgeCheck: {
      question: 'Where should `System.attachFinalizer(this)` be called inside a Queueable class?',
      options: [
        'At the very beginning of `execute(QueueableContext)`',
        'Inside a `catch (LimitException e)` block',
        'Only after the final DML statement',
        'Inside the constructor only',
      ],
      correctIndex: 0,
      explanation:
        'Attaching the Finalizer at the start of `execute()` ensures recovery runs even if an early line throws an unhandled exception.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_transaction_finalizers.htm',
      ],
    },
  },
  {
    slug: 'database-stateful-serialization',
    moduleNumber: 3,
    title: 'Database.Stateful & Heap Trade-Offs',
    summary:
      'Preserve lightweight counters across Batch Apex `execute()` chunks with `Database.Stateful` without creating serialization bloat.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'By default, Batch Apex is **stateless**: each `execute()` chunk starts with a fresh copy of instance variables. Implementing the marker interface `Database.Stateful` tells Salesforce to serialize instance member variables between `start()`, every `execute()` chunk, and `finish()`.',
    whyNeeded:
      'When you want a summary email in `finish()` showing total records processed, succeeded, and failed across 200 chunks, you need lightweight cross-chunk counters.',
    businessUseCase:
      'A nightly cleanup batch tracks `Integer processed = 0; Integer failed = 0;` via `Database.Stateful` and emails a single concise summary report to admins inside `finish()`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Add `Database.Stateful` to class declaration',
        explanation:
          'Only **instance** variables persist; `static` variables always reset on every chunk.',
      },
      {
        stepNumber: 2,
        title: 'Store only lightweight primitives/counters',
        explanation:
          'Avoid storing full SObject lists in instance state—persist row-level errors directly to a custom log object inside each `execute()` chunk.',
      },
      {
        stepNumber: 3,
        title: 'Report totals inside `finish()`',
        explanation:
          'Send a summary notification or enqueue follow-up processing using the final counter values.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Lightweight Stateful Batch Counters',
      source: `public with sharing class InvoiceCleanupBatch
    implements Database.Batchable<SObject>, Database.Stateful {
    private Integer succeeded = 0;
    private Integer failed = 0;

    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator('SELECT Id FROM Invoice__c WHERE Is_Expired__c = true');
    }

    public void execute(Database.BatchableContext bc, List<Invoice__c> scope) {
        Database.DeleteResult[] results = Database.delete(scope, false);
        for (Database.DeleteResult res : results) {
            if (res.isSuccess()) { succeeded++; } else { failed++; }
        }
    }

    public void finish(Database.BatchableContext bc) {
        System.debug('Cleanup finished. Succeeded=' + succeeded + ', Failed=' + failed);
    }
}`,
    },
    realWorldApplication:
      'A classic production bug is storing `List<String> errorMessages` across 1,000 chunks, eventually blowing the 12 MB heap limit and crashing the entire job.',
    behindTheScenes:
      'Between every `execute()` call, Salesforce serializes the class instance to storage and deserializes it for the next transaction—meaning large stateful collections directly slow down total job duration.',
    limitsAndSecurity:
      'All stateful fields must be serializable and stay well under the 12 MB async heap limit.',
    commonMistakes: [
      'Expecting `static` variables to persist across chunks with `Database.Stateful` (they do NOT).',
      'Storing thousands of SObjects or long error logs in stateful instance lists.',
      'Adding `Database.Stateful` unnecessarily when no cross-chunk state is needed.',
    ],
    bestPractices: [
      'Persist only integer counters or small ID sets in `Database.Stateful` fields.',
      'Write detailed row failures to an `Error_Log__c` object inside each `execute()` chunk.',
      'Keep batch classes stateless whenever possible for maximum throughput.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'With `Database.Stateful`, do `static` variables persist across Batch `execute()` chunks?',
        answer:
          'No! Only **instance** member variables are serialized and restored across chunks. Static variables are always reset per transaction.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'What is the main performance risk of `Database.Stateful`?',
        answer:
          'Serialization/deserialization overhead between every chunk and risking the 12 MB async heap limit if large collections are kept in memory.',
      },
    ],
    handsOnExercise:
      'Refactor a stateful batch storing `List<String> allErrors` so it stores only `Integer failedCount` and writes each chunk’s errors to a custom log object.',
    knowledgeCheck: {
      question: 'Which variables are preserved across Batch Apex `execute()` chunks when implementing `Database.Stateful`?',
      options: [
        'Static variables only',
        'Instance member variables only',
        'Local variables inside `execute()`',
        'Both static and local variables',
      ],
      correctIndex: 1,
      explanation:
        'Only instance member variables are serialized across chunks; static variables reset each transaction.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm',
      ],
    },
  },
  {
    slug: 'scheduled-apex-cron-expressions',
    moduleNumber: 3,
    title: 'Scheduled Apex & CRON Expression Design',
    summary:
      'Schedule recurring Apex jobs using the `Schedulable` interface, `System.schedule()`, and Salesforce 6/7-part CRON expressions.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'Scheduled Apex runs a class implementing `Schedulable` automatically on a recurring time schedule defined by a CRON expression (`Seconds Minutes Hours Day_of_month Month Day_of_week [Optional_year]`).',
    whyNeeded:
      'Operational housekeeping—nightly invoice archiving, weekly summary emails, stale lead cleanup—needs reliable hands-off execution on a predictable schedule.',
    businessUseCase:
      'An ops team schedules `InvoiceCleanupScheduler` to kick off `Database.executeBatch(new InvoiceCleanupBatch(), 200)` every night at 2:00 AM UTC.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Implement `Schedulable` cleanly',
        explanation:
          'Delegate heavy work straight to `Database.executeBatch(...)` or `System.enqueueJob(...)` inside `execute(SchedulableContext sc)`.',
      },
      {
        stepNumber: 2,
        title: 'Write a valid Salesforce CRON expression',
        explanation:
          'Example: `0 0 2 * * ?` runs every day at 2:00 AM (use `?` for either day-of-month OR day-of-week).',
      },
      {
        stepNumber: 3,
        title: 'Register & monitor via `CronTrigger`',
        explanation:
          'Call `System.schedule(jobName, cronExp, new MyScheduler())` and monitor under Setup → Scheduled Jobs.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Scheduling a Nightly Batch Job',
      source: `public with sharing class InvoiceCleanupScheduler implements Schedulable {
    public void execute(SchedulableContext sc) {
        Database.executeBatch(new InvoiceCleanupBatch(), 200);
    }

    // Example scheduling call (run once via Execute Anonymous or setup script):
    // System.schedule('Nightly Invoice Cleanup', '0 0 2 * * ?', new InvoiceCleanupScheduler());
}`,
    },
    realWorldApplication:
      'Note that you cannot edit an Apex class referenced by an active scheduled job until the job is aborted (or scheduled deploys are configured to allow it).',
    behindTheScenes:
      'Salesforce stores active schedules in the `CronTrigger` object and executes them as async transactions in the org’s time zone of the scheduling user.',
    limitsAndSecurity:
      'An org can have at most **100 scheduled Apex jobs** concurrently. Scheduled jobs run in the context of the user who scheduled them—use a dedicated integration/ops user rather than a departing employee.',
    commonMistakes: [
      'Putting `*` in BOTH day-of-month and day-of-week (Salesforce requires `?` in one of them!).',
      'Scheduling jobs under a personal developer user who may later be deactivated.',
      'Running heavy un-chunked DML directly inside `Schedulable.execute()`.',
    ],
    bestPractices: [
      'Delegate `Schedulable.execute()` straight to Batch or Queueable Apex.',
      'Schedule recurring jobs under a dedicated service/admin user.',
      'Test `System.schedule()` inside `Test.startTest()` / `Test.stopTest()`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the maximum number of concurrent scheduled Apex jobs allowed in a Salesforce org?',
        answer:
          '100 scheduled Apex jobs per org.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What does the CRON expression `0 30 6 ? * MON-FRI` mean in Salesforce?',
        answer:
          'Run at 6:30:00 AM every Monday through Friday.',
      },
    ],
    handsOnExercise:
      'Write the Salesforce CRON expression to run a cleanup scheduler at 1:15 AM every Sunday, and wrap a scheduling assertion in an Apex unit test.',
    knowledgeCheck: {
      question: 'Which CRON character must appear in EITHER day-of-month or day-of-week in Salesforce?',
      options: ['*', '?', '#', '/'],
      correctIndex: 1,
      explanation:
        'Salesforce CRON syntax requires `?` (no specific value) in either the day-of-month or day-of-week field.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_scheduler.htm',
      ],
    },
  },
];

import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 8 — Completes Module 3 (Async Apex: 12 / 12).
 * Total honest authored count after Batch 8: 40 / 120 (33.3%).
 */
export const BATCH_8_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'flex-queue-async-limits',
    moduleNumber: 3,
    title: 'Flex Queue, Holding Limit & Monitoring Jobs',
    summary:
      'Manage queued Batch Apex jobs with the Apex Flex Queue, understand the 100-job Holding limit, and monitor jobs via `AsyncApexJob`.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'The **Apex Flex Queue** holds up to 100 Batch Apex jobs in `Holding` status waiting for execution slots. Salesforce executes up to 5 concurrent Batch jobs at a time while letting admins reorder `Holding` jobs cleanly without failing submission.',
    whyNeeded:
      'Before Flex Queue, submitting a 6th concurrent Batch job threw an immediate exception. Production orgs running dozens of scheduled integrations rely on Flex Queue + `AsyncApexJob` monitoring to stay resilient.',
    businessUseCase:
      'During end-of-month close, finance prioritizes a critical `RevenueRecognitionBatch` to the front of the Flex Queue ahead of lower-priority cleanup jobs.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Submit batch job → enters `Holding`',
        explanation:
          'If 5 active batch jobs are already running, the new job waits safely in `Holding` status (max 100 jobs in Flex Queue).',
      },
      {
        stepNumber: 2,
        title: 'Reorder if needed with `System.FlexQueue`',
        explanation:
          'Admins or automation can call `FlexQueue.moveJobToFront(jobId)` to bump urgent jobs up.',
      },
      {
        stepNumber: 3,
        title: 'Query `AsyncApexJob` for live monitoring',
        explanation:
          'Track `Status`, `JobItemsProcessed`, `TotalJobItems`, and `NumberOfErrors` programmatically.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Checking Active Async Jobs Safely',
      source: `public with sharing class AsyncJobMonitor {
    public static List<AsyncApexJob> getRecentBatchJobs() {
        return [
            SELECT Id, ApexClass.Name, Status, JobItemsProcessed, TotalJobItems, NumberOfErrors
            FROM AsyncApexJob
            WHERE JobType = 'BatchApex'
            ORDER BY CreatedDate DESC
            LIMIT 20
        ];
    }
}`,
    },
    realWorldApplication:
      'Check the current `Holding` count before enqueuing non-urgent batches so lower-priority jobs back off instead of filling all 100 Flex Queue slots.',
    behindTheScenes:
      'Job lifecycle statuses progress from `Holding` → `Queued` → `Preparing` → `Processing` → `Completed` (or `Failed` / `Aborted`).',
    limitsAndSecurity:
      'Maximum **5 active concurrent Batch jobs** and **100 jobs in `Holding` status** inside the Flex Queue per org.',
    commonMistakes: [
      'Submitting hundreds of micro-batch jobs from a trigger, instantly exhausting the 100-job Flex Queue.',
      'Skipping `AsyncApexJob` monitoring and noticing silent batch failures days later.',
    ],
    bestPractices: [
      'Use `FlexQueue` helper methods to guard queue depth for non-critical jobs.',
      'Alert ops teams when `NumberOfErrors > 0` or `Status = Failed`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How many Batch Apex jobs can be active concurrently, and how many can wait in the Flex Queue?',
        answer:
          'Up to 5 Batch Apex jobs can be queued or active concurrently, and up to 100 additional jobs can sit in `Holding` status inside the Apex Flex Queue.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which standard object do you query to monitor Batch and Queueable job execution status?',
        answer:
          'Query the `AsyncApexJob` standard object filtering by `JobType`, `Status`, `NumberOfErrors`, and `ApexClass.Name`.',
      },
    ],
    handsOnExercise:
      'Write a helper method that returns `true` only if fewer than 80 Batch jobs are currently in `Holding` status before launching a low-priority cleanup batch.',
    knowledgeCheck: {
      question: 'What is the maximum number of Batch Apex jobs allowed in `Holding` status in the Flex Queue?',
      options: ['5', '50', '100', '250'],
      correctIndex: 2,
      explanation:
        'Salesforce allows up to 100 Batch Apex jobs in `Holding` status inside the Apex Flex Queue.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm#apex_batch_flex_queue',
      ],
    },
  },
  {
    slug: 'callouts-from-async-apex',
    moduleNumber: 3,
    title: 'HTTP Callouts in Batch & Queueable Apex',
    summary:
      'Enable outbound HTTP callouts from Batch and Queueable Apex using `Database.AllowsCallouts` while respecting the 100-callout-per-transaction limit.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Batch and Queueable classes do **not** allow HTTP callouts by default. Implementing the marker interface `Database.AllowsCallouts` enables outbound `Http().send(req)` calls inside each async transaction.',
    whyNeeded:
      'External integrations cannot run synchronously inside triggers (triggers forbid callouts directly and cannot hold DB locks during slow HTTP round-trips). Async Apex with `Database.AllowsCallouts` executes them safely in the background.',
    businessUseCase:
      'A nightly address-validation Batch job queries 1,000 Accounts and runs with **batch scope size 50** (well under the 100-callout-per-transaction limit) to call an external geocoding API.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Implement `Database.AllowsCallouts`',
        explanation:
          'Add the marker interface to your Queueable or Batch class declaration.',
      },
      {
        stepNumber: 2,
        title: 'Size Batch scope below the 100-callout cap',
        explanation:
          'If each record triggers 1 HTTP callout, run with scope size <= 50–100 (or use bulk external endpoints).',
      },
      {
        stepNumber: 3,
        title: 'Execute all callouts BEFORE uncommitted DML',
        explanation:
          'Collect API responses in memory first, then perform one bulk `Database.update(toUpdate, false)` after all callouts finish.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Queueable Callout Pattern with Named Credential',
      source: `public with sharing class GeocodingQueueable
    implements Queueable, Database.AllowsCallouts {
    private final Set<Id> accountIds;

    public GeocodingQueueable(Set<Id> accountIds) {
        this.accountIds = accountIds;
    }

    public void execute(QueueableContext ctx) {
        List<Account> accs = [SELECT Id, BillingPostalCode FROM Account WHERE Id IN :accountIds];
        // Perform callouts via callout:Named_Credential BEFORE any DML
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Geocoding_API/lookup');
        req.setMethod('GET');
        req.setTimeout(10000);
        // After all callouts complete, execute one bulk DML update
    }
}`,
    },
    realWorldApplication:
      'Always configure **Named Credentials** and explicit timeouts (`req.setTimeout(10000)`) so slow third-party APIs fail fast instead of hanging the async worker for 120 seconds.',
    behindTheScenes:
      'Each Batch `execute()` chunk gets its own fresh **100 callout** limit and **120-second cumulative timeout** budget.',
    limitsAndSecurity:
      'Never perform DML inside a chunk *before* the HTTP callout, or Salesforce throws `System.CalloutException: You have uncommitted work pending`.',
    commonMistakes: [
      'Forgetting `Database.AllowsCallouts` on the Batch/Queueable class.',
      'Running a Batch class with scope 200 when each record makes 1 callout (exceeds 100-callout limit!).',
      'Performing an error-log `insert` before the next loop iteration’s HTTP callout.',
    ],
    bestPractices: [
      'Execute all callouts first, store results in a `List`, and run DML once at the end.',
      'Always use Named Credentials and explicit HTTP timeouts.',
      'Right-size Batch scope to keep callout count safely under 100 per chunk.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which marker interface enables HTTP callouts inside Batch or Queueable Apex?',
        answer:
          '`Database.AllowsCallouts`.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'If a Batch job makes 1 HTTP callout per record, why would scope size 200 fail?',
        answer:
          'Each `execute()` chunk allows at most 100 HTTP callouts per transaction. With scope 200, callout #101 throws a `LimitException`. Lower the scope to <=100 (e.g., 50).',
      },
    ],
    handsOnExercise:
      'Write a Batch Apex skeleton implementing `Database.AllowsCallouts` that calls an external endpoint once per record with scope size 50 and updates Accounts in one bulk DML call after the loop.',
    knowledgeCheck: {
      question: 'Which error occurs if you perform DML in a Queueable transaction BEFORE an HTTP callout?',
      options: [
        'MIXED_DML_OPERATION',
        'You have uncommitted work pending',
        'UNABLE_TO_LOCK_ROW',
        'Too many SOQL queries',
      ],
      correctIndex: 1,
      explanation:
        'Salesforce forbids callouts after uncommitted DML in the same transaction to avoid holding database row locks during network waits.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_restful_http_callout.htm',
      ],
    },
  },
  {
    slug: 'batch-error-logging-partial-success',
    moduleNumber: 3,
    title: 'Partial Success & Error Logging in Batch Jobs',
    summary:
      'Keep large Batch Apex jobs resilient by using `Database.update(..., false)` and persisting structured row-level error logs per chunk.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'In Batch Apex processing thousands of records, one bad validation rule failure should not abort an entire 200-record chunk. Using partial-success DML (`allOrNone = false`) plus structured `Error_Log__c` insertion keeps valid records moving while capturing every failure for remediation.',
    whyNeeded:
      'Without partial-success logging, a single dirty record imported months ago breaks an entire nightly renewal batch repeatedly.',
    businessUseCase:
      'A renewal batch updates 10,000 Contracts. Nine rows fail a custom validation rule; the other 9,991 succeed and the 9 failures are written to `Integration_Log__c` with record ID and error message.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run DML with `allOrNone = false`',
        explanation:
          'Capture `Database.SaveResult[]` and iterate with an index back to the source SObject list.',
      },
      {
        stepNumber: 2,
        title: 'Collect structured error log SObjects',
        explanation:
          'Store `Job_Id__c`, `Record_Id__c`, `Error_Message__c`, and `Status_Code__c`.',
      },
      {
        stepNumber: 3,
        title: 'Insert error logs in one bulk DML call',
        explanation:
          'Keep log insertion at the end of `execute()` so it consumes only 1 DML statement per chunk.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Partial-Success Batch Execute with Error Log Collection',
      source: `public void execute(Database.BatchableContext bc, List<Account> scope) {
    Database.SaveResult[] results = Database.update(scope, false);
    List<String> errorLines = new List<String>();
    for (Integer i = 0; i < results.size(); i++) {
        if (!results[i].isSuccess()) {
            for (Database.Error err : results[i].getErrors()) {
                errorLines.add(scope[i].Id + ' | ' + err.getStatusCode() + ' | ' + err.getMessage());
            }
        }
    }
    if (!errorLines.isEmpty()) {
        // Persist errorLines to custom Error_Log__c object in one bulk insert
        System.debug('Batch errors: ' + String.join(errorLines, '\n'));
    }
}`,
    },
    realWorldApplication:
      'Never swallow `SaveResult` failures silently—even worse than a failed batch is data silently drifting out of sync with zero audit trail.',
    behindTheScenes:
      'Each failing row inside `Database.update(scope, false)` rolls back only itself while valid sibling rows commit cleanly when `execute()` finishes.',
    limitsAndSecurity:
      'Be mindful not to log sensitive customer PII (SSNs, tokens, passwords) into widely readable `Error_Log__c` records.',
    commonMistakes: [
      'Calling `update scope;` (all-or-nothing) in a huge maintenance batch.',
      'Inserting one `Error_Log__c` record per failed row inside the loop.',
      'Logging sensitive credentials or PII in plain text error logs.',
    ],
    bestPractices: [
      'Always correlate logs with `bc.getJobId()` for instant traceability.',
      'Bulk-insert error logs once per `execute()` chunk.',
      'Keep retention/archiving jobs on `Error_Log__c` so log tables never become an LDV problem.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you link a failed `Database.SaveResult` back to the exact input record when `res.getId()` is null on insert?',
        answer:
          'Use an indexed `for (Integer i = 0; i < results.size(); i++)` loop so `scope[i]` always corresponds to `results[i]`.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why should you persist row errors inside each `execute()` chunk instead of storing them in `Database.Stateful`?',
        answer:
          'To avoid serialization overhead and prevent blowing the 12 MB async heap limit on large batches with many failures.',
      },
    ],
    handsOnExercise:
      'Write a Batch `execute()` method that updates Accounts with `allOrNone = false`, captures failures using an indexed loop, and logs them without consuming extra DML inside the loop.',
    knowledgeCheck: {
      question: 'When inserting records with `Database.insert(list, false)`, how do you identify which input record failed?',
      options: [
        'Call `res.getId()` (it is always populated on failure)',
        'Use the matching loop index `list[i]` alongside `results[i]`',
        'Query `AsyncApexJob` inside the loop',
        'Parse the stack trace string',
      ],
      correctIndex: 1,
      explanation:
        'Failed inserts have a null `getId()`, so matching array index `i` between `results[i]` and `list[i]` reliably identifies the failed record.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_database_saveresult.htm',
      ],
    },
  },
  {
    slug: 'testing-async-apex',
    moduleNumber: 3,
    title: 'Testing Batch, Queueable & Scheduled Apex',
    summary:
      'Test asynchronous Apex reliably inside synchronous unit tests using `Test.startTest()` / `Test.stopTest()`, single-chunk rules, and `HttpCalloutMock`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce unit tests run synchronously, so any Batch, Queueable, `@future`, or Scheduled job enqueued inside `Test.startTest()` ... `Test.stopTest()` executes **synchronously** the moment `Test.stopTest()` is called, allowing immediate assertions.',
    whyNeeded:
      'If you forget `Test.stopTest()`, your assertions run **before** the async job executes, causing flaky or false-negative test failures.',
    businessUseCase:
      'A QA test suite seeds 200 Accounts, executes `Database.executeBatch(new CleanupBatch(), 200)` inside `startTest()`/`stopTest()`, and asserts all 200 records are updated immediately afterward.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Seed data before `Test.startTest()`',
        explanation:
          'Keep test data volume <= Batch scope size so all records fit into **one** `execute()` invocation (a Salesforce test rule!).',
      },
      {
        stepNumber: 2,
        title: 'Enqueue async job inside `startTest()` / `stopTest()`',
        explanation:
          'Register `Test.setMock(HttpCalloutMock.class, ...)` if the job makes callouts.',
      },
      {
        stepNumber: 3,
        title: 'Assert final database state after `Test.stopTest()`',
        explanation:
          'Re-query updated records and assert business outcomes with `Assert.areEqual`.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Testing Batch Apex in One Chunk',
      source: `@IsTest
private class InvoiceCleanupBatchTest {
    @IsTest
    static void deletesExpiredInvoices() {
        List<Invoice__c> invoices = new List<Invoice__c>();
        for (Integer i = 0; i < 200; i++) {
            invoices.add(new Invoice__c(Is_Expired__c = true));
        }
        insert invoices;

        Test.startTest();
        Database.executeBatch(new InvoiceCleanupBatch(), 200);
        Test.stopTest();

        Assert.areEqual(0, [SELECT COUNT() FROM Invoice__c WHERE Is_Expired__c = true]);
    }
}`,
    },
    realWorldApplication:
      'Note that chained Queueable jobs inside tests only execute **one level deep** per `Test.stopTest()` in standard Apex tests—test the chained job directly in its own test method.',
    behindTheScenes:
      'In Apex unit tests, `Database.executeBatch` forbids invoking `execute()` more than once inside a single test method—exceeding batch scope size throws `UnexpectedException`.',
    limitsAndSecurity:
      'Always test negative paths (HTTP 500 mock, invalid data) and permission-constrained runs (`System.runAs`) in addition to happy paths.',
    commonMistakes: [
      'Inserting 400 records in a Batch test with scope size 200 (triggers multiple `execute()` calls, which fails in Apex tests!).',
      'Placing `Assert.*` calls *before* `Test.stopTest()`.',
      'Expecting multi-hop Queueable chains to all run automatically inside one `Test.stopTest()`.',
    ],
    bestPractices: [
      'Match test record count to `<= batchScopeSize` for Batch tests.',
      'Always assert final queried DB state after `Test.stopTest()`.',
      'Test Finalizer logic directly via mock/context helpers where needed.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why must Batch Apex tests keep inserted records at or below the batch scope size?',
        answer:
          'Because Apex tests only allow a single invocation of `execute()` per `Database.executeBatch` call within a test method.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What happens if you assert Batch results before calling `Test.stopTest()`?',
        answer:
          'The Batch job has not executed yet, so assertions observe the pre-batch database state and fail.',
      },
    ],
    handsOnExercise:
      'Write a test for `InvoiceCleanupScheduler` verifying both that the scheduled `CronTrigger` exists and that `Test.stopTest()` triggers the job.',
    knowledgeCheck: {
      question: 'Which method forces enqueued async Apex jobs to execute synchronously inside a unit test?',
      options: ['Test.flushAsync()', 'Test.stopTest()', 'System.runAsync()', 'Database.commit()'],
      correctIndex: 1,
      explanation:
        '`Test.stopTest()` executes all asynchronous jobs enqueued since `Test.startTest()` synchronously before assertions continue.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm#apex_batch_testing',
      ],
    },
  },
  {
    slug: 'async-design-anti-patterns',
    moduleNumber: 3,
    title: 'Async Apex Anti-Patterns to Avoid',
    summary:
      'Spot and eliminate the most common production async failures: enqueuing inside loops, unbounded chaining, silent catch blocks, and stateful heap bloat.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Async Apex solves scale problems when used deliberately, but careless async patterns silently amplify failures across the entire org—filling queues, exhausting daily async limits (250,000 invocations/24h base), and creating race conditions.',
    whyNeeded:
      'One buggy trigger enqueuing a Queueable inside a `for` loop can exhaust an org’s entire 24-hour asynchronous execution budget during a single Data Loader import.',
    businessUseCase:
      'A post-mortem reveals an integration outage happened because a retry Queueable had no max-attempt limit and re-enqueued itself 180,000 times overnight after an API outage.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Never enqueue async jobs inside loops',
        explanation:
          'Collect all IDs first, then enqueue **one** Queueable or Batch job outside the loop.',
      },
      {
        stepNumber: 2,
        title: 'Always bound retry & chaining depth',
        explanation:
          'Use an explicit `attempt` counter with max retries and exponential backoff or dead-letter logging.',
      },
      {
        stepNumber: 3,
        title: 'Protect idempotency',
        explanation:
          'Design async jobs so re-running the same job on the same record produces the exact same safe result without duplicating records or charges.',
      },
    ],
    realWorldApplication:
      'Always add a kill-switch Custom Metadata flag around scheduled and chained async jobs so on-call engineers can pause runaway retries in seconds without deploying code.',
    behindTheScenes:
      'Salesforce caps daily async Apex executions across the entire org (generally 250,000 per 24 hours or 200 × user licenses, whichever is greater).',
    limitsAndSecurity:
      'Synchronous transactions can enqueue at most **50 Queueable jobs** (`System.enqueueJob`); Queueable chaining allows only **1** child job from inside `execute()`.',
    commonMistakes: [
      'Calling `System.enqueueJob()` or `@future` inside a `for` loop.',
      'Chaining Queueables endlessly with no exit condition or max attempt cap.',
      'Assuming async jobs always execute in the exact order they were enqueued.',
    ],
    bestPractices: [
      'Batch IDs into a single async invocation per transaction.',
      'Build idempotency keys and retry caps into every integration job.',
      'Add a Custom Metadata kill-switch and monitor `AsyncApexJob` proactively.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How many Queueable jobs can be enqueued from inside a single synchronous transaction vs. inside a Queueable `execute()`?',
        answer:
          'Up to 50 Queueable jobs from a synchronous transaction, and at most 1 chained child Queueable job from inside another Queueable `execute()`.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why is idempotency essential in resilient async integrations?',
        answer:
          'Because retries, Finalizers, or duplicate triggers can cause the same logical event to run twice. Idempotency ensures duplicates do not create double records or duplicate side effects.',
      },
    ],
    handsOnExercise:
      'Review an async retry Queueable and list 3 safeguards you would add to prevent an overnight runaway retry storm.',
    knowledgeCheck: {
      question: 'What is the maximum number of child Queueable jobs you can enqueue from inside a running Queueable `execute()`?',
      options: ['1', '5', '50', '100'],
      correctIndex: 0,
      explanation:
        'A running Queueable job can chain at most 1 child Queueable job per execution.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_queueing_jobs.htm',
      ],
    },
  },
];

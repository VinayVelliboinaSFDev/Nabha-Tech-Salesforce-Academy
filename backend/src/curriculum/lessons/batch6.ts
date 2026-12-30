import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 6 — Completes Module 2 (Apex Development: 12 / 12).
 * Total honest authored count after Batch 6: 30 / 120 (25.0%).
 */
export const BATCH_6_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'trigger-recursion-control',
    moduleNumber: 2,
    title: 'Trigger Recursion Control Patterns',
    summary:
      'Prevent infinite trigger loops safely for bulk loads of 200+ records using `Set<Id>` guards and field-change checks instead of naive static booleans.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Trigger recursion occurs when a trigger performs DML that directly or indirectly causes the same trigger to fire again in the same transaction. Controlling recursion prevents wasted SOQL/DML calls, CPU timeouts, and `Maximum trigger depth exceeded` exceptions.',
    whyNeeded:
      'Naive `static Boolean hasRun = true` flags break catastrophically during bulk imports over 200 records: Salesforce chunks 400 rows into two batches of 200 inside the same transaction, silently skipping records 201–400.',
    businessUseCase:
      'Updating a Contact’s `MailingCity` updates its parent Account, which triggers an Account handler syncing sibling Contacts—creating an infinite loop unless guarded by `Set<Id>` and value-change comparisons.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Check actual field value changes first',
        explanation:
          'Compare `Trigger.new` against `Trigger.oldMap` and act only when relevant fields actually changed.',
      },
      {
        stepNumber: 2,
        title: 'Track processed IDs in a static Set<Id>',
        explanation:
          'Record processed IDs per operation context so chunk 2 (records 201–400) still executes normally.',
      },
      {
        stepNumber: 3,
        title: 'Provide a Custom Metadata bypass switch',
        explanation:
          'Allow controlled data migrations or emergency fixes to disable specific handlers cleanly without code edits.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Bulk-Safe Set<Id> Recursion Guard',
      source: `public with sharing class AccountTriggerHandler {
    private static Set<Id> processedAfterUpdateIds = new Set<Id>();

    public static void handleAfterUpdate(
        List<Account> newList,
        Map<Id, Account> oldMap
    ) {
        List<Account> changed = new List<Account>();
        for (Account acc : newList) {
            if (processedAfterUpdateIds.contains(acc.Id)) {
                continue;
            }
            if (acc.BillingCity != oldMap.get(acc.Id).BillingCity) {
                changed.add(acc);
                processedAfterUpdateIds.add(acc.Id);
            }
        }
        if (!changed.isEmpty()) {
            // Execute downstream sync only for genuinely changed, unprocessed rows
        }
    }
}`,
    },
    realWorldApplication:
      'Using a `Map<String, Set<Id>>` keyed by trigger event (`beforeUpdate`, `afterUpdate`) lets one clean handler utility guard multiple events safely in enterprise frameworks.',
    behindTheScenes:
      'Static variables persist for the **entire Apex transaction**—across all 200-record chunks of a single bulk DML call—and reset automatically when the transaction finishes.',
    limitsAndSecurity:
      'Salesforce enforces a hard maximum trigger depth (default 16 nested trigger invocations) and throws `DmlException: Maximum trigger depth exceeded` if recursion is uncontrolled.',
    commonMistakes: [
      'Using a single `static Boolean hasRun = false;` flag that skips records 201–400.',
      'Adding `acc.Id` to `processedIds` inside `before insert` (where IDs are null).',
      'Skipping value-change comparisons (`newVal != oldVal`) before enqueuing updates.',
    ],
    bestPractices: [
      'Always combine field-change detection with `Set<Id>` tracking per event.',
      'Never mutate unrelated records unconditionally in `after update`.',
      'Test recursion guards with **more than 200 records** (e.g., 250–400) in unit tests.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why does a `static Boolean hasRun = true` flag fail on Data Loader updates of 400 records?',
        answer:
          'Salesforce splits 400 records into two chunks of 200 inside the same transaction. Static variables persist across chunks, so chunk 2 sees `hasRun == true` and is skipped completely.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'What is the cleanest way to allow admins to temporarily bypass a trigger during a migration?',
        answer:
          'Check a Custom Metadata Type flag (or Custom Permission) at the top of the trigger handler before running business logic.',
      },
    ],
    handsOnExercise:
      'Write a unit test inserting 250 Accounts and updating a tracked field to verify your `Set<Id>` guard processes **all 250** records without skipping chunk 2.',
    knowledgeCheck: {
      question: 'Which data structure is safe for trigger recursion control across bulk loads over 200 records?',
      options: [
        'A single static Boolean flag',
        'A static Set<Id> paired with field-change checks',
        'A hardcoded List of 200 IDs',
        'A global Integer counter capped at 1',
      ],
      correctIndex: 1,
      explanation:
        'A `Set<Id>` tracks which specific records were already processed so subsequent 200-record chunks still run.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_bestpract.htm',
      ],
    },
  },
  {
    slug: 'exception-handling-custom-errors',
    moduleNumber: 2,
    title: 'Exception Handling, Savepoints & Error Logging',
    summary:
      'Build resilient Apex services using try/catch/finally, custom exceptions, `Database.setSavepoint()` rollbacks, and structured error logging.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Apex exception handling (`try`, `catch`, `finally`, custom `Exception` subclasses) lets you recover gracefully from expected errors (like `DmlException` or `CalloutException`). Savepoints (`Database.setSavepoint()` and `Database.rollback(sp)`) enable atomic rollback across multi-step operations.',
    whyNeeded:
      'Unhandled exceptions crash user screens with cryptic stack traces and fail entire batches silently. Proper error handling keeps data consistent and gives ops teams actionable diagnostics.',
    businessUseCase:
      'Creating a customer Order and updating inventory must stay atomic: if inventory deduction fails, roll back to the Savepoint and log the failure to an `Integration_Log__c` record after rollback.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Catch specific exceptions before generic Exception',
        explanation:
          'Handle `DmlException`, `QueryException`, and `CalloutException` distinctly before falling back to `Exception`.',
      },
      {
        stepNumber: 2,
        title: 'Roll back multi-step DML with Savepoints',
        explanation:
          'Capture `Savepoint sp = Database.setSavepoint()` before the first DML, and call `Database.rollback(sp)` inside `catch`.',
      },
      {
        stepNumber: 3,
        title: 'Persist logs outside the rolled-back scope',
        explanation:
          'Insert error log records **after** `Database.rollback(sp)` (or publish an immediate-commit Platform Event so logs survive even fatal rollbacks!).',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Atomic Savepoint Rollback with Custom Error Log',
      source: `public with sharing class OrderPlacementService {
    public class OrderException extends Exception {}

    public static void placeOrder(Order__c ord, List<Order_Line__c> lines) {
        Savepoint sp = Database.setSavepoint();
        try {
            insert as user ord;
            for (Order_Line__c line : lines) {
                line.Order__c = ord.Id;
            }
            insert as user lines;
        } catch (DmlException e) {
            Database.rollback(sp);
            throw new OrderException('Order failed: ' + e.getMessage());
        }
    }
}`,
    },
    realWorldApplication:
      'Remember that `LimitException` **cannot** be caught in Apex! Use Queueable `System.Finalizer` or immediate-publish Platform Events when you must capture logs after a `LimitException`.',
    behindTheScenes:
      'Calling `Database.setSavepoint()` consumes **1 DML statement** against the 150-DML limit. Releasing unused savepoints is important in complex transactions.',
    limitsAndSecurity:
      'Never expose raw internal stack traces or SOQL query strings to external community/guest users. Log internal details securely and show clear user-friendly messages.',
    commonMistakes: [
      'Writing an empty `catch (Exception e) {}` block that silently swallows bugs.',
      'Attempting to catch `System.LimitException` (it is uncatchable!).',
      'Inserting an error log record **before** calling `Database.rollback(sp)` (the log itself gets rolled back!).',
    ],
    bestPractices: [
      'Catch specific exception types first and log structured context (record ID, error type, message).',
      'Use `Publish Immediately` Platform Events for error logging that must survive transaction rollbacks.',
      'Avoid using `try/catch` for routine control flow.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Can a `System.LimitException` be caught using `try/catch` in Apex?',
        answer:
          'No. `LimitException` cannot be caught in Apex; the transaction aborts and rolls back immediately (though a Queueable `Finalizer` can inspect it in a separate recovery transaction).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Does `Database.setSavepoint()` count toward any governor limit?',
        answer:
          'Yes. Each `Database.setSavepoint()` call counts as 1 DML statement toward the per-transaction DML limit.',
      },
    ],
    handsOnExercise:
      'Wrap a two-step Account + Contact insert inside a Savepoint rollback and publish an error log Platform Event inside the `catch` block.',
    knowledgeCheck: {
      question: 'Which exception type is impossible to catch with `try/catch` inside the failing Apex transaction?',
      options: ['DmlException', 'CalloutException', 'NullPointerException', 'LimitException'],
      correctIndex: 3,
      explanation:
        'Salesforce forbids catching `LimitException` so runaway code cannot ignore multi-tenant governor limits.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_exception_overview.htm',
      ],
    },
  },
  {
    slug: 'apex-governor-limits-guide',
    moduleNumber: 2,
    title: 'Governor Limits & Transaction Budgeting',
    summary:
      'Learn verified synchronous vs. asynchronous Salesforce governor limits and monitor consumption at runtime using the `Limits` class.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'Salesforce enforces per-transaction **Governor Limits** across shared multi-tenant resources. Synchronous and asynchronous transactions have distinct budgets (e.g., SOQL queries: 100 sync / 200 async; DML statements: 150; CPU time: 10,000 ms sync / 60,000 ms async; Heap: 6 MB sync / 12 MB async).',
    whyNeeded:
      'Building without a transaction budget leads to production outages during peak sales loads, bulk imports, or seasonal renewal runs.',
    businessUseCase:
      'A trigger framework logs warning metrics when `Limits.getQueries() >= 80` or `Limits.getCpuTime() >= 8000` so teams catch creeping limit pressure before hitting a hard `LimitException`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Know your exact transaction budget',
        explanation:
          'Confirm whether code runs synchronously (UI/API/trigger) or asynchronously (Batch `execute`, Queueable, `@future`).',
      },
      {
        stepNumber: 2,
        title: 'Inspect live consumption with `Limits.*`',
        explanation:
          'Use `Limits.getQueries()`, `Limits.getDmlStatements()`, `Limits.getCpuTime()`, and `Limits.getHeapSize()` during development and tests.',
      },
      {
        stepNumber: 3,
        title: 'Offload heavy work to async transactions',
        explanation:
          'Move large reports, callouts, and multi-thousand-row updates to Batch/Queueable Apex to get fresh async budgets.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Inspecting Transaction Budget with System.Limits',
      source: `public with sharing class LimitMonitor {
    public static String snapshot() {
        return 'SOQL: ' + Limits.getQueries() + '/' + Limits.getLimitQueries()
            + ' | DML: ' + Limits.getDmlStatements() + '/' + Limits.getLimitDmlStatements()
            + ' | CPU(ms): ' + Limits.getCpuTime() + '/' + Limits.getLimitCpuTime()
            + ' | Heap(B): ' + Limits.getHeapSize() + '/' + Limits.getLimitHeapSize();
    }
}`,
    },
    realWorldApplication:
      'In Apex unit tests, pair `Limits.getQueries()` assertions with `Test.startTest()` / `Test.stopTest()` to prove a bulk trigger stays well below 100 SOQL queries even for 200 records.',
    behindTheScenes:
      'Every Apex class, trigger, Flow, and Validation Rule executing inside a single save shares the same transaction limit counter. Only a separate async transaction (Batch `execute` chunk, Queueable job) resets the counters.',
    limitsAndSecurity:
      'Verify current limits against Salesforce’s official Execution Governors and Limits documentation each release: 100 sync / 200 async SOQL, 50,000 SOQL rows, 150 DML statements, 10,000 DML rows, 100 callouts, 10s sync / 60s async CPU, 6 MB sync / 12 MB async heap.',
    commonMistakes: [
      'Testing with only 1 record instead of 200 records.',
      'Assuming Flows or managed-free sub-packages get separate SOQL limits.',
      'Ignoring CPU time consumed by deeply nested loops or regexes on large strings.',
    ],
    bestPractices: [
      'Reserve at least 30–40% headroom in every trigger handler so future automation fits cleanly.',
      'Cache expensive Custom Metadata or Describe lookups statically per transaction.',
      'Check `/simulations` to watch live simulated governor-limit resets per Batch `execute()` chunk.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Compare synchronous vs. asynchronous limits for SOQL queries, CPU time, and Heap size.',
        answer:
          'SOQL: 100 sync vs. 200 async. CPU time: 10,000 ms sync vs. 60,000 ms async. Heap size: 6 MB sync vs. 12 MB async.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the maximum number of HTTP callouts allowed per Apex transaction?',
        answer:
          '100 callouts per transaction (with a cumulative timeout limit of 120 seconds across all callouts in the transaction).',
      },
    ],
    handsOnExercise:
      'Add `LimitMonitor.snapshot()` inside a test processing 200 Accounts and assert that `Limits.getQueries() <= 5`.',
    knowledgeCheck: {
      question: 'What is the synchronous Apex CPU time limit per transaction?',
      options: ['5,000 ms', '10,000 ms', '30,000 ms', '60,000 ms'],
      correctIndex: 1,
      explanation:
        'Synchronous Apex transactions have a 10,000 ms (10 second) CPU time limit; asynchronous transactions allow 60,000 ms.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm',
      ],
    },
  },
  {
    slug: 'apex-unit-testing-best-practices',
    moduleNumber: 2,
    title: 'Apex Unit Testing, Test.startTest & Mocking',
    summary:
      'Write meaningful, isolated Apex unit tests using `@TestSetup`, `Test.startTest()`/`Test.stopTest()`, `Assert` class, `System.runAs`, and `HttpCalloutMock`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Apex unit tests verify functional correctness, bulkification, security, and error handling in isolation from production data (`SeeAllData=false` by default). Salesforce requires >=75% overall coverage and >0% per trigger for production deployments.',
    whyNeeded:
      'Tests written only to chase 75% line coverage miss real bulkification bugs, broken assertions, and permission failures during upgrades.',
    businessUseCase:
      'A CI pipeline runs a test suite using `@TestSetup` to seed 200 Accounts once, `Test.startTest()`/`Test.stopTest()` to verify async Queueable execution, and `HttpCalloutMock` to simulate ERP 500 errors cleanly.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Build reusable data with `@TestSetup`',
        explanation:
          'Insert shared test records once per test class—each `@IsTest` method rolls back cleanly after finishing.',
      },
      {
        stepNumber: 2,
        title: 'Wrap the action under test with `Test.startTest()` / `Test.stopTest()`',
        explanation:
          'Grants fresh governor limits to the code under test and flushes async jobs synchronously on `stopTest()`.',
      },
      {
        stepNumber: 3,
        title: 'Assert outcomes with modern `Assert.*` methods',
        explanation:
          'Verify positive, negative, bulk (200 rows), and permission (`System.runAs`) paths.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Modern Apex Test with @TestSetup & Assert',
      source: `@IsTest
private class AccountServiceTest {
    @TestSetup
    static void setupData() {
        List<Account> accs = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accs.add(new Account(Name = 'Test Account ' + i));
        }
        insert accs;
    }

    @IsTest
    static void updatesAll200AccountsBulkSafely() {
        List<Account> accs = [SELECT Id, Name FROM Account];
        Test.startTest();
        // Invoke service method under fresh limits
        Test.stopTest();
        Assert.areEqual(200, accs.size(), 'All 200 test accounts should be present.');
    }
}`,
    },
    realWorldApplication:
      'Always use `Test.setMock(HttpCalloutMock.class, mock)` for HTTP callout tests because Salesforce blocks real outbound HTTP requests during Apex tests.',
    behindTheScenes:
      'Test DML runs inside an isolated transaction rolled back automatically when each test method finishes, leaving the org clean.',
    limitsAndSecurity:
      'Never set `@IsTest(SeeAllData=true)` unless testing a platform feature that strictly requires it (like Pricebook2 in legacy cases). Use `System.runAs(restrictedUser)` to verify CRUD/FLS/Sharing enforcement.',
    commonMistakes: [
      'Writing tests with zero `Assert.*` statements just to hit 75% coverage.',
      'Testing with only 1 record instead of 200.',
      'Using `SeeAllData=true` causing brittle tests across sandboxes.',
    ],
    bestPractices: [
      'Use a shared `TestDataFactory` class across test suites.',
      'Test happy paths, error paths, bulk (200 rows), and restricted-user paths.',
      'Use modern `Assert.areEqual` / `Assert.isTrue` over legacy `System.assertEquals`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What are the minimum Apex test coverage requirements to deploy to Production?',
        answer:
          'At least 75% overall Apex code coverage across the org, every trigger must have >0% coverage, and all executed tests must pass.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you call `Test.startTest()` and `Test.stopTest()` around an async job in a test?',
        answer:
          '`Test.startTest()` grants fresh governor limits for the code under test, and `Test.stopTest()` forces enqueued `@future`, Queueable, or Batch jobs to run synchronously before assertions execute.',
      },
    ],
    handsOnExercise:
      'Write a test class with `@TestSetup`, a 200-record bulk test, and a negative test verifying a custom exception is thrown on invalid input.',
    knowledgeCheck: {
      question: 'Which mock interface is required to test Apex HTTP callouts?',
      options: ['Test.CalloutStub', 'HttpCalloutMock', 'Database.Mockable', 'RestMockClient'],
      correctIndex: 1,
      explanation:
        'Implement `HttpCalloutMock` and register it with `Test.setMock(HttpCalloutMock.class, mock)`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_testing_best_practices.htm',
      ],
    },
  },
  {
    slug: 'dynamic-apex-schema-describe',
    moduleNumber: 2,
    title: 'Dynamic Apex, SOQL & Schema Describe',
    summary:
      'Inspect objects and fields dynamically using `Schema.getGlobalDescribe()`, `SObjectType.getDescribe()`, and safely bind dynamic SOQL with `Database.queryWithBinds()`.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Dynamic Apex lets code inspect metadata (`Schema` describe calls) and construct SOQL queries or SObject mutations dynamically at runtime when object or field names are not known at compile time.',
    whyNeeded:
      'Reusable frameworks (generic CSV exporters, dynamic datatable LWC controllers, configurable trigger handlers) need to operate across multiple standard and custom objects without duplicating code per object.',
    businessUseCase:
      'A reusable LWC table controller accepts an object API name and a list of requested field names, validates both against `Schema.getGlobalDescribe()`, and queries safely with `Database.queryWithBinds()`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Describe metadata cleanly',
        explanation:
          'Prefer targeted `Account.SObjectType.getDescribe()` over calling expensive `Schema.getGlobalDescribe()` repeatedly.',
      },
      {
        stepNumber: 2,
        title: 'Allowlist all dynamic identifiers',
        explanation:
          'Verify object and field API names exist in describe metadata (and check `isAccessible()`!) before building dynamic SOQL.',
      },
      {
        stepNumber: 3,
        title: 'Use `Database.queryWithBinds()`',
        explanation:
          'Pass runtime filter values in a `Map<String, Object>` rather than concatenating strings—eliminating SOQL injection.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Safe Dynamic SOQL with Database.queryWithBinds',
      source: `public with sharing class DynamicLookupService {
    public static List<SObject> findByNamePrefix(String sobjectName, String prefix) {
        Schema.SObjectType targetType = Schema.getGlobalDescribe().get(sobjectName);
        if (targetType == null || !targetType.getDescribe().isAccessible()) {
            throw new SecurityException('Object is not accessible.');
        }
        String soql = 'SELECT Id, Name FROM ' + targetType.getDescribe().getName()
            + ' WHERE Name LIKE :pattern WITH USER_MODE LIMIT 20';
        Map<String, Object> binds = new Map<String, Object>{ 'pattern' => prefix + '%' };
        return Database.queryWithBinds(soql, binds, AccessLevel.USER_MODE);
    }
}`,
    },
    realWorldApplication:
      'Always cache `Schema.getGlobalDescribe()` in a static variable if called multiple times in a transaction, because describing hundreds of objects consumes measurable CPU time.',
    behindTheScenes:
      'Using `targetType.getDescribe().getName()` ensures the canonical API name from Salesforce metadata enters the SOQL string rather than untrusted raw user input.',
    limitsAndSecurity:
      'Dynamic SOQL is the #1 source of **SOQL injection** findings in AppExchange Security Reviews. Always use bind variables (`queryWithBinds`) and strict identifier allowlists.',
    commonMistakes: [
      'Concatenating raw user input directly into `Database.query(...)`.',
      'Calling `Schema.getGlobalDescribe()` inside a `for` loop.',
      'Skipping object/field accessibility checks on dynamic endpoints.',
    ],
    bestPractices: [
      'Prefer static SOQL whenever objects/fields are known at compile time.',
      'Use `Database.queryWithBinds()` with `AccessLevel.USER_MODE`.',
      'Validate dynamic object/field names against `Schema` describe metadata.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you prevent SOQL injection in dynamic Apex queries?',
        answer:
          'Use bind variables via `Database.queryWithBinds()`, validate dynamic object/field names against `Schema` describe allowlists, and apply `String.escapeSingleQuotes()` only as a fallback for escaped literals.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why should you avoid calling `Schema.getGlobalDescribe()` inside loops?',
        answer:
          'It inspects every object in the org and consumes significant CPU time. Prefer targeted `SObjectType.getDescribe()` or cache the map in a static variable once per transaction.',
      },
    ],
    handsOnExercise:
      'Build a helper method that returns a `List<String>` of all accessible, custom field API names for any supplied SObject API name.',
    knowledgeCheck: {
      question: 'Which Apex method safely passes dynamic bind values via a `Map<String, Object>`?',
      options: [
        'Database.rawQuery()',
        'Database.queryWithBinds()',
        'Search.bindQuery()',
        'Schema.queryMap()',
      ],
      correctIndex: 1,
      explanation:
        '`Database.queryWithBinds(query, bindMap, accessLevel)` binds runtime variables safely without string concatenation.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_database.htm#apex_System_Database_queryWithBinds',
      ],
    },
  },
  {
    slug: 'apex-security-user-mode',
    moduleNumber: 2,
    title: 'Enforcing Security in Apex (WITH USER_MODE)',
    summary:
      'Enforce CRUD, FLS, and Record-Level Sharing together cleanly using `WITH USER_MODE`, `AccessLevel.USER_MODE`, and `Security.stripInaccessible()`.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: true,
    conceptDefinition:
      'Apex executes in **system mode** by default (ignoring object CRUD and field-level security). Adding `with sharing` enforces **only** record-level sharing. To enforce **all three layers** (CRUD, FLS, and sharing) cleanly in modern Apex, use `WITH USER_MODE` in SOQL and `as user` / `AccessLevel.USER_MODE` in DML.',
    whyNeeded:
      'Forgetting FLS/CRUD checks exposes sensitive fields (salaries, margins, SSNs) through custom LWCs and APIs even when a user’s Profile hides them in the UI.',
    businessUseCase:
      'A custom Account summary LWC queries `Revenue_Margin__c` with `WITH USER_MODE`: junior reps without FLS Read on `Revenue_Margin__c` are safely blocked instead of seeing confidential margin data.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Declare `with sharing` or `inherited sharing` on classes',
        explanation:
          'Never assume `with sharing` enforces CRUD/FLS—it enforces record-level sharing only.',
      },
      {
        stepNumber: 2,
        title: 'Add `WITH USER_MODE` to SOQL queries',
        explanation:
          'Enforces CRUD, FLS, and sharing consistently and reports all field violations in a single exception.',
      },
      {
        stepNumber: 3,
        title: 'Use `as user` / `AccessLevel.USER_MODE` on DML',
        explanation:
          'Or strip inaccessible fields gracefully with `Security.stripInaccessible()` when partial field rendering is preferred.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Enforcing CRUD, FLS, and Sharing Together',
      source: `public inherited sharing class SecureAccountService {
    public static List<Account> getVisibleAccounts() {
        return [
            SELECT Id, Name, AnnualRevenue
            FROM Account
            WITH USER_MODE
            ORDER BY Name
            LIMIT 50
        ];
    }

    public static void updateAccounts(List<Account> accounts) {
        update as user accounts;
    }
}`,
    },
    realWorldApplication:
      'Use `Security.stripInaccessible(AccessType.READABLE, records)` when an API should still return permitted fields while dropping restricted ones rather than throwing an exception.',
    behindTheScenes:
      'Unlike legacy `WITH SECURITY_ENFORCED` (which stops at the first violation), `WITH USER_MODE` collects all inaccessible fields and enforces record sharing automatically.',
    limitsAndSecurity:
      'Use `SYSTEM_MODE` only in deliberate, audited backend processes (such as nightly system aggregations) and document the justification explicitly in code review.',
    commonMistakes: [
      'Believing `with sharing` alone enforces CRUD and FLS (it does NOT!).',
      'Using `WITH SYSTEM_MODE` indiscriminately in user-facing LWC controllers.',
      'Forgetting to handle `QueryException` / `DmlException` gracefully in the UI.',
    ],
    bestPractices: [
      'Default to `inherited sharing` on reusable service/selector classes.',
      'Use `WITH USER_MODE` and `as user` DML for all user-facing features.',
      'Write negative `System.runAs(restrictedUser)` tests verifying denied fields/objects.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Does adding `with sharing` to an Apex class enforce CRUD and FLS?',
        answer:
          'No! `with sharing` enforces **only** record-level sharing (OWD, Role Hierarchy, Sharing Rules). Use `WITH USER_MODE` / `as user` DML (or `stripInaccessible`) to enforce CRUD and FLS.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'When should you prefer `Security.stripInaccessible()` over `WITH USER_MODE`?',
        answer:
          'When you want to gracefully remove restricted fields from a query result or DML payload and continue processing the permitted fields instead of aborting with an exception.',
      },
    ],
    handsOnExercise:
      'Refactor a legacy `without sharing` controller query into an `inherited sharing` selector using `WITH USER_MODE` and write a `System.runAs()` negative test.',
    knowledgeCheck: {
      question: 'Which SOQL clause enforces CRUD, FLS, AND record-level sharing together?',
      options: [
        'with sharing',
        'WITH USER_MODE',
        'FOR UPDATE',
        'ALL ROWS',
      ],
      correctIndex: 1,
      explanation:
        '`WITH USER_MODE` enforces object CRUD, field-level security, and record-level sharing consistently.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_enforce_usermode.htm',
      ],
    },
  },
];

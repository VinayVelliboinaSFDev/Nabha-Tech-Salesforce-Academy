import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 19 — Module 9: Salesforce Architecture (Part 1 of 2, 6 lessons).
 * Covers layered application architecture, Apex design patterns, enterprise trigger
 * frameworks, separation of concerns, governor-limits architecture, and transactions.
 */
export const BATCH_19_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-application-architecture',
    moduleNumber: 9,
    title: 'Layered Salesforce Application Architecture',
    summary:
      'Structure enterprise Salesforce apps using distinct Presentation, Application/Service, Domain, Selector, and Integration layers.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Enterprise Salesforce apps borrow **Apex Enterprise Patterns (FFLib-style layering)** to separate responsibilities into clear layers: **Presentation** (LWC/Aura/REST/Flow), **Service** (use-case orchestration & transaction boundary), **Domain** (object business logic & validations), **Selector** (encapsulated SOQL queries), and **Integration** (outbound HTTP clients).',
    whyNeeded:
      'When SOQL queries, callouts, trigger logic, and UI DTO formatting live inside one monolithic controller class, small requirement changes break unrelated flows and unit tests become slow and brittle.',
    businessUseCase:
      'Both an LWC button (`OrderController`) and an inbound REST API (`OrderRestResource`) delegate to `OrderService.approveOrders(orderIds)`, which loads records via `OrdersSelector`, validates rules in `OrdersDomain`, and publishes events once per transaction.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Keep entry points thin',
        explanation:
          'LWC `@AuraEnabled` controllers, triggers, Batch `execute()`, and `@RestResource` classes should parse inputs, call a Service method, and format outputs—nothing else.',
      },
      {
        stepNumber: 2,
        title: 'Centralize business rules in Service & Domain layers',
        explanation:
          'Service layer coordinates multi-object transactions and Unit of Work commits; Domain layer encapsulates single-sObject behavior and invariants.',
      },
      {
        stepNumber: 3,
        title: 'Isolate queries and external calls',
        explanation:
          'Selector classes own bulkified, security-aware SOQL queries; Integration clients own `HttpRequest` / Named Credential callouts so mocks are effortless.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Thin Controller Delegating to Service & Selector',
      source: `public with sharing class OpportunityCloseController {
    @AuraEnabled
    public static void closeWon(Id opportunityId) {
        if (opportunityId == null) {
            throw new AuraHandledException('Opportunity ID is required.');
        }
        OpportunityService.markClosedWon(new Set<Id>{ opportunityId });
    }
}

public with sharing class OpportunityService {
    public static void markClosedWon(Set<Id> oppIds) {
        List<Opportunity> opps = OpportunitySelector.selectByIds(oppIds);
        for (Opportunity opp : opps) {
            opp.StageName = 'Closed Won';
        }
        Database.update(opps, AccessLevel.USER_MODE);
    }
}`,
    },
    realWorldApplication:
      'Combine layered classes with strict `with sharing` / `inherited sharing` conventions: entry points declare `with sharing`, reusable Selectors/Services declare `inherited sharing`.',
    behindTheScenes:
      'A clear layer boundary makes dependency injection possible in Apex tests—replacing slow real DML/SOQL calls with fast in-memory stubs when testing pure domain math.',
    limitsAndSecurity:
      'Always enforce CRUD, FLS, and sharing consistently at the Service/Selector boundary (`WITH USER_MODE` / `AccessLevel.USER_MODE`), never assuming the UI layer checked permissions.',
    commonMistakes: [
      'Putting business logic directly inside `@AuraEnabled` controllers so Flows and triggers duplicate the same rules.',
      'Letting Selector classes execute DML or outbound HTTP callouts.',
    ],
    bestPractices: [
      'Design every Service method to accept `Set<Id>` or `List<sObject>` (bulk-first signatures).',
      'Document layer rules in your repo `ARCHITECTURE.md` and enforce them during PR reviews.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the purpose of separating Service, Domain, and Selector layers in Salesforce?',
        answer:
          'The Service layer orchestrates business use cases and transaction boundaries across objects; the Domain layer enforces single-object invariants and lifecycle behavior; the Selector layer encapsulates reusable, bulkified, security-aware SOQL queries.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why should an LWC `@AuraEnabled` controller stay thin?',
        answer:
          'Thin controllers prevent business logic duplication across LWC, Flows, triggers, and REST APIs, keeping transaction orchestration reusable and far easier to unit test.',
      },
    ],
    handsOnExercise:
      'Refactor a hypothetical 300-line `CaseController` that mixes SOQL, SLA math, DML, and a Slack webhook callout into 4 cleanly named classes across Presentation, Service, Selector, and Integration layers.',
    knowledgeCheck: {
      question: 'In Apex Enterprise Patterns, which layer is primarily responsible for encapsulating reusable SOQL queries?',
      options: ['Presentation Layer', 'Selector Layer', 'Trigger Layer', 'Integration Layer'],
      correctIndex: 1,
      explanation:
        'Selector classes centralize SOQL queries so field lists, security clauses (`WITH USER_MODE`), and bulk filtering stay consistent across the codebase.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_defining.htm',
      ],
    },
  },
  {
    slug: 'apex-design-patterns',
    moduleNumber: 9,
    title: 'Apex Design Patterns (Singleton, Factory, Strategy)',
    summary:
      'Apply proven GoF design patterns—Singleton, Factory, Strategy, Builder, and Dependency Injection—tailored for Salesforce governor limits.',
    level: 'ADVANCED',
    estimatedMinutes: 22,
    isPublicSample: false,
    conceptDefinition:
      'Design patterns are reusable structural solutions to recurring software problems. In Salesforce Apex, **Singleton** caches expensive metadata/queries within a transaction, **Factory** dynamically instantiates implementations, **Strategy** swaps algorithms cleanly without giant `if/else` chains, and **Dependency Injection (DI)** enables deterministic unit testing.',
    whyNeeded:
      'Governor limits punish repeated queries for the same Custom Metadata or RecordTypes; rigid `if/else` chains break the Open/Closed Principle whenever a new region, ERP, or pricing tier launches.',
    businessUseCase:
      'A global pricing engine uses a **Strategy** interface (`DiscountStrategy`) mapped via Custom Metadata and instantiated by a **Factory**, allowing a new `EMEA_DiscountStrategy` to be added with zero changes to core checkout code.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Use Singleton for per-transaction caching',
        explanation:
          'Load `RecordType` IDs, `CustomMetadata`, or user settings once per Apex transaction into a static instance to save repeated SOQL queries.',
      },
      {
        stepNumber: 2,
        title: 'Use Strategy + Factory for pluggable rules',
        explanation:
          'Define an Apex `interface`, store concrete class names in Custom Metadata (`Type.forName(className).newInstance()`), and select behavior dynamically.',
      },
      {
        stepNumber: 3,
        title: 'Inject dependencies for fast tests',
        explanation:
          'Accept interfaces or virtual collaborators via constructors (with `@TestVisible` setters when needed) so tests can substitute stubs/mocks cleanly.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Strategy & Factory Pattern Driven by Custom Metadata',
      source: `public interface TaxCalculator {
    Decimal calculate(Decimal amount);
}

public with sharing class UsTaxCalculator implements TaxCalculator {
    public Decimal calculate(Decimal amount) {
        return amount * 0.08;
    }
}

public with sharing class TaxCalculatorFactory {
    public static TaxCalculator forRegion(String regionClassName) {
        Type t = Type.forName(regionClassName);
        if (t == null) {
            throw new IllegalArgumentException('Unknown tax strategy: ' + regionClassName);
        }
        return (TaxCalculator) t.newInstance();
    }
}`,
    },
    realWorldApplication:
      'Pair the Factory pattern with an allowlist in Custom Metadata so only vetted Apex classes implementing the expected interface can be instantiated dynamically.',
    behindTheScenes:
      'Remember that Apex `static` variables are scoped to a **single transaction** (never shared across users or requests)—making Singleton completely thread-safe inside Salesforce.',
    limitsAndSecurity:
      'Validate dynamic `Type.forName()` strings against a trusted metadata registry rather than raw user input, preventing unexpected class instantiation.',
    commonMistakes: [
      'Over-engineering a simple 10-line helper into 6 interfaces and abstract factories.',
      'Assuming a static Singleton cache persists across separate user requests (it resets every transaction).',
    ],
    bestPractices: [
      'Apply patterns strictly when solving real duplication, governor-limit waste, or extensibility pain.',
      'Keep Singleton caches immutable or cleared cleanly if testing multiple scenarios in one test method.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Why is the Singleton pattern especially useful for saving governor limits in Salesforce?',
        answer:
          'Within one Apex transaction, a Singleton loads shared configuration or RecordType metadata once and caches it in a static variable—preventing repeated SOQL queries across chained triggers and service calls.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How does the Strategy pattern eliminate brittle `if/else` chains in enterprise Apex?',
        answer:
          'Each business variation implements a common interface. A Factory picks the right implementation at runtime (often via Custom Metadata + `Type.forName()`), letting you add new behaviors without modifying existing callers.',
      },
    ],
    handsOnExercise:
      'Implement a `NotificationChannel` interface with `EmailChannel` and `SlackChannel` classes plus a `NotificationFactory` that validates allowed channel keys.',
    knowledgeCheck: {
      question: 'What is the scope/lifetime of a static Singleton variable in Salesforce Apex?',
      options: [
        'Shared globally across all users until org restart',
        'Scoped strictly to a single Apex execution transaction',
        'Persisted permanently in the database',
        'Shared across an entire user browser session',
      ],
      correctIndex: 1,
      explanation:
        'Apex static variables live only for the duration of the single execution transaction and reset automatically on every new request or async `execute()` chunk.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_type.htm',
      ],
    },
  },
  {
    slug: 'trigger-framework-architecture',
    moduleNumber: 9,
    title: 'Enterprise Trigger Framework Architecture',
    summary:
      'Standardize trigger execution with one-trigger-per-object, typed handlers, metadata bypass switches, Unit of Work, and safe recursion control.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'An **enterprise trigger framework** enforces one logicless trigger per sObject delegating to a structured handler class with context hooks (`beforeInsert`, `afterUpdate`, etc.), **metadata-driven bypass controls**, deterministic execution order, and **bulk-safe recursion guards**.',
    whyNeeded:
      'Multiple triggers on the same object execute in **non-deterministic order**, duplicate SOQL queries, and make disabling automation during data migrations nearly impossible.',
    businessUseCase:
      'A multi-team org uses a `TriggerHandler` base class + `Trigger_Setting__mdt` (Custom Metadata) so any team can disable `CaseTriggerHandler` for a specific migration persona without deploying code changes.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create one logicless trigger per sObject',
        explanation:
          'Subscribe to all needed events (`before insert, after insert, before update, after update, before delete, after delete, after undelete`) and invoke `new AccountTriggerHandler().run();`.',
      },
      {
        stepNumber: 2,
        title: 'Gate execution with Custom Metadata / Custom Permission bypass',
        explanation:
          'Allow admins and migration users to bypass handlers declaratively without risking forgotten `if (false)` code edits.',
      },
      {
        stepNumber: 3,
        title: 'Track processed record IDs—never a naive Boolean!',
        explanation:
          'A static `Boolean hasRun` skips records 201–400 during a 400-row batch DML! Track `Set<Id>` per action/handler instead.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Clean Logicless Trigger + Base Handler Pattern',
      source: `trigger AccountTrigger on Account (
    before insert, after insert,
    before update, after update,
    before delete, after delete,
    after undelete
) {
    new AccountTriggerHandler().run();
}

public virtual class TriggerHandler {
    private static Set<String> bypassedHandlers = new Set<String>();

    public static void bypass(String handlerName) {
        bypassedHandlers.add(handlerName);
    }

    public void run() {
        String name = String.valueOf(this).substringBefore(':');
        if (bypassedHandlers.contains(name)) return;
        if (Trigger.isBefore && Trigger.isInsert) beforeInsert();
        else if (Trigger.isAfter && Trigger.isUpdate) afterUpdate();
        // ...dispatch remaining trigger contexts cleanly
    }

    protected virtual void beforeInsert() {}
    protected virtual void afterUpdate() {}
}`,
    },
    realWorldApplication:
      'Combine your trigger framework with a **Unit of Work** pattern (register new/dirty records and commit DML once at the end of the handler) to minimize DML calls and lock duration.',
    behindTheScenes:
      'During a bulk update of 400 records, Salesforce invokes the trigger **twice** in chunks of 200 within the *same* transaction—preserving static variables across both chunks!',
    limitsAndSecurity:
      'Remember that Apex triggers run in **system mode** by default; explicitly guard any cross-object updates or user-facing logic with appropriate sharing and security checks.',
    commonMistakes: [
      'Using `private static Boolean isExecuted = true;` which silently drops records 201–400 in bulk DML loads.',
      'Creating 3 separate triggers on `Account` and expecting them to fire in alphabetical order.',
    ],
    bestPractices: [
      'Keep field-change filtering tight: compare `Trigger.new` against `Trigger.oldMap` so handlers only act when relevant fields actually change.',
      'Support declarative bypass via Custom Permissions (e.g., `Bypass_Automation`) for data loads.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why is a static `Boolean` recursion guard dangerous for bulk DML operations?',
        answer:
          'When 400 records are inserted/updated, Salesforce splits them into two 200-record chunks inside the same transaction. A static `Boolean` set to `true` during chunk 1 causes chunk 2 (records 201–400) to be completely skipped.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What happens if an sObject has two active Apex triggers for the same `before update` event?',
        answer:
          'Salesforce does **not guarantee** execution order between multiple triggers on the same object and event, making behavior unpredictable and hard to debug.',
      },
    ],
    handsOnExercise:
      'Extend `TriggerHandler` above with a `Set<Id> processedUpdateIds` guard and a `FeatureManagement.checkPermission(\'Bypass_Triggers\')` check.',
    knowledgeCheck: {
      question: 'Which approach safely prevents infinite trigger recursion WITHOUT skipping later 200-record chunks in a 400-row bulk DML?',
      options: [
        'Setting a static Boolean flag to true after chunk 1',
        'Checking field-value changes against Trigger.oldMap and tracking processed record IDs in a Set<Id>',
        'Putting DML inside a for-loop',
        'Splitting logic into five separate triggers',
      ],
      correctIndex: 1,
      explanation:
        'Filtering on actual field changes (`oldMap`) and tracking already-processed record IDs in a `Set<Id>` prevents re-entry safely while still processing every 200-record chunk.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_bestpract.htm',
      ],
    },
  },
  {
    slug: 'separation-of-concerns-modularity',
    moduleNumber: 9,
    title: 'Separation of Concerns & Modular Design',
    summary:
      'Reduce coupling and blast radius across large Salesforce orgs using cohesive modules, clear API contracts, and unlocked packages.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      '**Separation of Concerns (SoC)** divides a complex org into cohesive, loosely coupled modules (e.g., `core-logging`, `sales-quoting`, `service-sla`, `erp-integration`). Each module owns a clear boundary, exposes stable public contracts, and hides internal helpers.',
    whyNeeded:
      'In a "happy soup" org where every trigger references every custom object and helper directly, changing one Opportunity validation breaks Service Cloud tests and stalls releases.',
    businessUseCase:
      'A multi-team enterprise isolates logging and feature flags inside a shared **`core-platform` Unlocked Package**, allowing Sales and Service teams to ship features independently on top of versioned dependencies.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Group metadata by business capability, not type',
        explanation:
          'Organize SFDX directories around domains (`force-app/sales`, `force-app/service`, `force-app/shared`) rather than one giant `classes/` dump.',
      },
      {
        stepNumber: 2,
        title: 'Enforce one-way dependency graphs',
        explanation:
          'Feature modules may depend on `core-shared`, but `core-shared` must never depend back on `sales` or `service` (zero circular dependencies).',
      },
      {
        stepNumber: 3,
        title: 'Communicate across domains via Events or Service interfaces',
        explanation:
          'Use Platform Events or clean service interfaces instead of directly reaching into another domain’s private objects/fields.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Clean Modular Dependency Direction (No Cycles)',
      source: `  [sales-quoting]      [service-case-sla]
         \\                     /
      (depends on)        (depends on)
           \\                 /
             v             v
      [core-logging & feature-flags]

Rule: Upper domains depend on shared core.
      Shared core NEVER imports Sales or Service metadata.`,
    },
    realWorldApplication:
      'Map `sfdx-project.json` `packageDirectories` cleanly so your org is ready for **Unlocked Packages** when team size grows past 10–15 developers.',
    behindTheScenes:
      'Decoupled modules compile and test faster because teams can validate only impacted packages instead of running thousands of unrelated Apex tests on every PR.',
    limitsAndSecurity:
      'Keep permission sets modular per business capability (Persona Permission Set Groups) rather than dumping unrelated object permissions into one monolith profile.',
    commonMistakes: [
      'Creating circular dependencies between two packages/modules (breaks modular deployments).',
      'Sharing internal helper classes across domains without defining a stable interface contract.',
    ],
    bestPractices: [
      'Keep helper classes cohesive and single-purpose (avoid 2,000-line `Utils.cls` god classes).',
      'Emit domain events (`Order_Activated__e`) when crossing major bounded-context boundaries.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is a "happy soup" Salesforce org and how do Unlocked Packages solve it?',
        answer:
          'A "happy soup" org stores all metadata in one tangled global namespace with hidden cross-dependencies. Unlocked Packages enforce explicit module boundaries, versioning, and clean dependency graphs so teams can develop, test, and deploy independently.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why are circular dependencies harmful between modular Salesforce packages?',
        answer:
          'If Package A depends on Package B and Package B depends on Package A, neither package can be installed, upgraded, or tested independently.',
      },
    ],
    handsOnExercise:
      'Sketch a 4-module `sfdx-project.json` layout (`core`, `sales`, `service`, `integrations`) showing which module is allowed to depend on which.',
    knowledgeCheck: {
      question: 'Which code organization smell violates Separation of Concerns most directly?',
      options: [
        'Dedicated Selector class per sObject',
        'A 2,500-line `GlobalUtils` class mixing SOQL, DML, callouts, and UI formatting',
        'Versioned Unlocked Packages',
        'Domain-scoped Permission Sets',
      ],
      correctIndex: 1,
      explanation:
        'A god utility class mixes unrelated responsibilities, creating tight coupling and wide regression blast radii whenever a single helper changes.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_unlocked_pkg_intro.htm',
      ],
    },
  },
  {
    slug: 'governor-limits-architecture',
    moduleNumber: 9,
    title: 'Resource-Aware Governor Limits Architecture',
    summary:
      'Design systems that stay far below SOQL, DML, CPU, Heap, Callout, and Async governor limits even at 10× expected production traffic.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Because Salesforce runs on a **shared multi-tenant platform**, per-transaction **governor limits** guarantee no single tenant starves others. Architects design for **headroom**—monitoring `Limits.getQueries()`, `Limits.getDmlStatements()`, `Limits.getCpuTime()`, and `Limits.getHeapSize()` rather than discovering limits in production.',
    whyNeeded:
      'A transaction that uses 92 SOQL queries in QA passes testing, then blows up with `LimitException: Too many SOQL queries: 101` the moment someone adds one managed package or Flow.',
    businessUseCase:
      'An Order activation workflow shares a budget across a Flow, two triggers, and a tax package. Caching metadata in a Singleton, querying once via a Selector, and offloading invoice PDF generation to Queueable keeps CPU under 2,200 ms (vs. 10,000 ms sync cap).',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Know the critical synchronous vs. asynchronous limits',
        explanation:
          'Sync: **100 SOQL**, **150 DML**, **10,000 ms CPU**, **6 MB Heap**, **10,000 DML rows**. Async: **200 SOQL**, **150 DML**, **60,000 ms CPU**, **12 MB Heap**, **10,000 DML rows**, **100 callouts**.',
      },
      {
        stepNumber: 2,
        title: 'Design for bulk 200-record batches',
        explanation:
          'Always test triggers and Services with 200+ records inside `Test.startTest()` / `Test.stopTest()` and inspect `Limits.*` headroom.',
      },
      {
        stepNumber: 3,
        title: 'Shed heavy work to async boundaries',
        explanation:
          'Move large aggregations, callouts, PDF generation, and cross-object fan-out into Queueable or Batch Apex where each chunk gets fresh limits.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Instrumenting Governor-Limit Headroom in Critical Paths',
      source: `public with sharing class LimitTelemetry {
    public static void logSnapshot(String stage) {
        System.debug(LoggingLevel.INFO,
            stage
            + ' | SOQL=' + Limits.getQueries() + '/' + Limits.getLimitQueries()
            + ' | DML=' + Limits.getDmlStatements() + '/' + Limits.getLimitDmlStatements()
            + ' | CPU=' + Limits.getCpuTime() + '/' + Limits.getLimitCpuTime() + 'ms'
            + ' | Heap=' + Limits.getHeapSize() + '/' + Limits.getLimitHeapSize() + 'B'
        );
    }
}`,
    },
    realWorldApplication:
      'Use **SOQL `for` loops** (`for (List<Account> batch : [SELECT ...])`) when processing large result sets to stream 200 rows at a time and avoid hitting the 6 MB / 12 MB Heap limit.',
    behindTheScenes:
      'Note that **all** Apex triggers, Before/After-Save Flows, managed packages, and validation formulas invoked during one save share the **exact same** transaction governor-limit bucket!',
    limitsAndSecurity:
      'Remember `LimitException` **cannot be caught** by `try/catch`. You must prevent hitting limits structurally through bulkification, caching, and async decomposition.',
    commonMistakes: [
      'Wrapping code in `try/catch (Exception e)` expecting to recover from `System.LimitException`.',
      'Counting only your own trigger’s SOQL queries while ignoring Flows and managed packages sharing the transaction.',
    ],
    bestPractices: [
      'Target < 50% governor-limit consumption under peak 200-record bulk tests to leave margin for growth and managed packages.',
      'Use `Map` lookups (`O(1)`) instead of nested `for` loops (`O(n²)`) to save Apex CPU time.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Compare SOQL queries, CPU time, and Heap size limits between Synchronous and Asynchronous Apex.',
        answer:
          'Synchronous Apex allows **100 SOQL queries**, **10,000 ms CPU**, and **6 MB Heap**. Asynchronous Apex (Future, Queueable, Batch `execute()`, Scheduled) allows **200 SOQL queries**, **60,000 ms CPU**, and **12 MB Heap**.',
      },
      {
        difficulty: 'BASIC',
        question: 'Can you catch a `System.LimitException` inside a `try/catch` block in Apex?',
        answer:
          'No—`System.LimitException` is uncatchable and immediately terminates and rolls back the transaction. Limits must be avoided proactively via bulkification, caching, and async processing.',
      },
    ],
    handsOnExercise:
      'Add `LimitTelemetry.logSnapshot()` checkpoints inside a 200-record trigger test and verify SOQL, DML, CPU, and Heap stay below 50% of their synchronous limits.',
    knowledgeCheck: {
      question: 'What is the maximum Heap size limit for a single **synchronous** Apex transaction?',
      options: ['2 MB', '6 MB', '12 MB', '50 MB'],
      correctIndex: 1,
      explanation:
        'Synchronous Apex transactions have a **6 MB** Heap limit; Asynchronous Apex transactions have a **12 MB** Heap limit.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm',
      ],
    },
  },
  {
    slug: 'transaction-boundaries-savepoints',
    moduleNumber: 9,
    title: 'Transaction Boundaries, Savepoints & Rollback',
    summary:
      'Control atomicity deliberately across multi-step DML using `Savepoint`, `Database.rollback()`, partial-success DML, and async commit boundaries.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A **Salesforce transaction** is an atomic unit of database work: either every DML change commits together, or an uncaught exception rolls all changes back. Developers gain finer control with **`Database.setSavepoint()`** / **`Database.rollback(sp)`** and partial-success `Database.*(records, false)` methods.',
    whyNeeded:
      'When creating an Account, Contact, and Order together in one Service call, leaving a half-created orphan Account behind after the Order fails corrupts business state.',
    businessUseCase:
      'An onboarding Service wraps Account, Contact, and Entitlement creation in a `Savepoint`. If Entitlement validation fails, it rolls back the entire onboarding transaction cleanly while publishing an `Error_Log__e` (`Publish Immediately`) so the failure is still recorded.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define the true atomic boundary',
        explanation:
          'Ask which writes MUST succeed or fail together (Account + Contract = same transaction) versus independent side effects (welcome email / ERP sync = async after commit).',
      },
      {
        stepNumber: 2,
        title: 'Use `Savepoint` for explicit partial/conditional rollback',
        explanation:
          'Call `Savepoint sp = Database.setSavepoint();`, execute DML, and invoke `Database.rollback(sp);` inside `catch` before rethrowing or returning a structured error DTO.',
      },
      {
        stepNumber: 3,
        title: 'Watch out for DML statement counts & callouts',
        explanation:
          'Each `setSavepoint()` counts as a **DML statement** (max 150) and prevents synchronous HTTP callouts later in the same transaction.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Explicit Transaction Rollback Using Database.Savepoint',
      source: `public with sharing class OnboardingService {
    public static Id createCustomerPackage(Account acc, Contact primaryContact) {
        Savepoint sp = Database.setSavepoint();
        try {
            insert as user acc;
            primaryContact.AccountId = acc.Id;
            insert as user primaryContact;
            return acc.Id;
        } catch (Exception ex) {
            Database.rollback(sp);
            throw ex;
        }
    }
}`,
    },
    realWorldApplication:
      'Because `Database.rollback(sp)` also rolls back any standard `Error_Log__c` rows inserted after `sp`, use a **Platform Event with `Publish Immediately`** to persist failure logs outside the rolled-back transaction!',
    behindTheScenes:
      'Static Apex variables in memory are **not** rolled back by `Database.rollback(sp)`—only database state changes (sObjects) revert. Clear any in-memory caches or ID sets if your handler catches and continues.',
    limitsAndSecurity:
      'Each `Database.setSavepoint()` and `Database.rollback()` counts against the **150 DML statements** governor limit, and `setSavepoint()` counts as uncommitted work blocking subsequent HTTP callouts.',
    commonMistakes: [
      'Inserting an `Error_Log__c` record *before* calling `Database.rollback(sp)` and wondering why the log vanished.',
      'Assuming `Database.rollback(sp)` reverts static Apex variables in memory.',
    ],
    bestPractices: [
      'Keep savepoints rare and scoped around genuine multi-step business invariants.',
      'Log failures across rollback boundaries using `Publish Immediately` Platform Events.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Why does a custom `Error_Log__c` record disappear if you insert it inside a `catch` block before calling `Database.rollback(sp)`?',
        answer:
          'Every DML change made after `Database.setSavepoint()` is undone by `Database.rollback(sp)`. Roll back **first**, or publish an `Error_Log__e` Platform Event configured with `Publish Immediately` so logging survives rollback.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Do `Database.setSavepoint()` and `Database.rollback()` count against Salesforce governor limits?',
        answer:
          'Yes—setting a savepoint and rolling back each count as a DML statement toward the 150-DML-statements limit (and `setSavepoint()` blocks subsequent synchronous HTTP callouts in the same transaction).',
      },
    ],
    handsOnExercise:
      'Update `OnboardingService` so that on rollback it still publishes an `Error_Log__e` event containing the failed exception type and message.',
    knowledgeCheck: {
      question: 'Which statement about `Database.rollback(sp)` is TRUE?',
      options: [
        'It rolls back both database records AND static Apex variables',
        'It rolls back database changes since `sp`, but leaves in-memory Apex variables unchanged',
        'It does not count toward DML governor limits',
        'It cancels already-committed asynchronous Queueable jobs from previous transactions',
      ],
      correctIndex: 1,
      explanation:
        '`Database.rollback(sp)` reverts database DML state back to the savepoint, while in-memory Apex variables remain untouched.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_transaction_control.htm',
      ],
    },
  },
];

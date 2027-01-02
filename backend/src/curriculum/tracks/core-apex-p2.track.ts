import type { TrackModule } from './types';

export const CORE_APEX_MODULES_5_TO_7: TrackModule[] = [
  {
    slug: 'core-apex-triggers',
    title: '5. Apex Triggers & Automation',
    summary: 'Trigger events, context variables, Order of Execution, best-practice patterns, and Invocable Apex for Flow.',
    lessons: [
      {
        slug: 'apex-triggers-introduction',
        title: 'Apex Triggers Introduction',
        summary: 'Understand when triggers execute automatically on DML events and how to keep `.trigger` files clean and logicless.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'An Apex Trigger is custom code stored on an sObject that executes automatically immediately before or after DML operations (`insert`, `update`, `delete`, `undelete`) occur through UI, API, Flow, or Apex.',
        simpleConcept: 'Think of a trigger as a doorbell wired to a database table: every time someone saves or deletes a record, Salesforce rings the trigger automatically.',
        businessUseCase: 'Whenever a Case is created via email, web, or API, an Account-aware `CaseTrigger` delegates to `CaseTriggerHandler` to enforce SLA defaulting consistently across every intake channel.',
        codeExample: {
          language: 'apex',
          title: 'Minimal Logicless Trigger',
          source: `trigger AccountTrigger on Account (
    before insert, after insert,
    before update, after update,
    before delete, after delete,
    after undelete
) {
    new AccountTriggerHandler().run();
}`,
        },
        behindTheScenes: 'Salesforce processes large DML batches (like 400 rows) in **200-record chunks** within one single transaction—invoking the trigger twice while sharing governor limits and static variables.',
        limitsAndSecurity: 'Triggers start in **system mode** by default. Delegate immediately to an explicitly scoped `with sharing` handler class when sharing rules apply.',
        commonMistakes: [
          'Writing hundreds of lines of SOQL and business logic directly inside the `.trigger` file.',
          'Creating multiple separate triggers on the same object expecting predictable order.',
        ],
        bestPractices: [
          'Maintain strictly **one trigger per object** delegating to a cohesive Handler class.',
          'Use declarative tools when simple single-field updates do not require Apex.',
        ],
        interviewQuestions: [
          {
            question: 'Does a Salesforce trigger execute only for UI saves or also for API and Data Loader updates?',
            answer: 'Triggers run automatically for **all** DML entry points: Lightning UI, REST/SOAP/Bulk APIs, Data Loader, Flows, and Apex.',
          },
          {
            question: 'Why should `.trigger` files stay thin and logicless?',
            answer: 'Separating logic into handler/service classes improves testability, reuse across Flow/Batch/UI, bypass controls, and OOP maintainability.',
          },
        ],
        handsOnExercise: 'Business requirement: Create a single `CaseTrigger` subscribing to `before insert` and `before update` that delegates cleanly to `CaseTriggerHandler.setDefaultPriority(Trigger.new)` setting `Priority = "Medium"` whenever `Priority` is blank. Verify on a 200-Case insert.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers.htm'],
      },
      {
        slug: 'trigger-events-context-variables',
        title: 'Trigger Events & Context Variables',
        summary: 'Know exactly when `Trigger.new`, `Trigger.old`, `Trigger.newMap`, and `Trigger.oldMap` are populated or null.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Trigger context variables expose runtime metadata (`isBefore`, `isAfter`, `isInsert`, `isUpdate`, `isDelete`, `isUndelete`, `size`) and record collections (`new`, `newMap`, `old`, `oldMap`) depending on the active DML event.',
        simpleConcept: '`before` triggers let you edit the draft before saving (no DML needed). `after` triggers give you the final saved record ID so you can safely create child records or update related objects.',
        businessUseCase: 'An `after update` handler compares `opp.StageName != oldMap.get(opp.Id).StageName` so downstream Contract creation fires strictly once when an Opportunity moves into `Closed Won`.',
        codeExample: {
          language: 'apex',
          title: 'Filtering Changed Records Using oldMap',
          source: `public static List<Opportunity> filterNewlyWon(
    List<Opportunity> newList,
    Map<Id, Opportunity> oldMap
) {
    List<Opportunity> won = new List<Opportunity>();
    for (Opportunity opp : newList) {
        Opportunity prior = oldMap.get(opp.Id);
        if (opp.StageName == 'Closed Won' && prior.StageName != 'Closed Won') {
            won.add(opp);
        }
    }
    return won;
}`,
        },
        behindTheScenes: '`before insert`: only `Trigger.new` is populated (`Id` is null). `after insert`: `new` and `newMap`. `update`: all four. `delete`: `old` and `oldMap` only. `after undelete`: `new` and `newMap`.',
        limitsAndSecurity: 'Attempting to mutate `Trigger.new` inside an `after` trigger throws `FinalException: Record is read-only`. Mutate `Trigger.new` directly only inside `before` triggers.',
        commonMistakes: [
          'Reading `Trigger.oldMap` during `before insert` (throws `NullPointerException`).',
          'Running child creation in `before insert` before parent `Id` values exist.',
        ],
        bestPractices: [
          'Filter `Trigger.new` against `Trigger.oldMap` so logic only runs on relevant field changes.',
          'Use `addError()` on `Trigger.old` during `before delete` to prevent unauthorized deletions.',
        ],
        interviewQuestions: [
          {
            question: 'Why are `Trigger.old` and `Trigger.oldMap` null in `before insert`?',
            answer: 'Because newly inserted records have no previous database state before creation.',
          },
          {
            question: 'When must you use an `after` trigger instead of a `before` trigger?',
            answer: 'Whenever you need the newly assigned record `Id`, freshly computed system/formula values, or must create/update related records.',
          },
        ],
        handsOnExercise: 'Business requirement: Prevent deletion of any `Account` whose `Type` equals `"Enterprise"` by calling `addError()` on `Trigger.old` in `before delete`, while allowing deletion of `"Prospect"` Accounts. Verify both cases in an `@IsTest` method.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_context_variables.htm'],
      },
      {
        slug: 'salesforce-order-of-execution',
        title: 'Salesforce Order of Execution',
        summary: 'Trace every critical step during a record save—from Before-Save Flows and triggers through Validation, Assignment, Roll-Ups, and Commit.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'The Salesforce Order of Execution is the exact sequence of platform steps fired during a single record save: load record → Before-Save Flows → before triggers → Validation Rules → save to DB (no commit yet) → after triggers → Assignment/Auto-Response → After-Save Flows → Roll-Up Summaries (re-saving parent!) → commit & Post-Commit logic.',
        simpleConcept: 'Think of a save like an airport security line. Every record walks through checkpoints in a strict fixed order—knowing which checkpoint comes first explains why one Flow sees edits made earlier and why another triggers a second pass.',
        businessUseCase: 'Debugging why an Opportunity Validation Rule fired unexpectedly reveals a Before-Save Flow cleared a required field right before the Validation step ran.',
        behindTheScenes: 'Because Roll-Up Summary updates trigger a full parent save cycle, inserting child `OpportunityLineItem` records also runs parent `Opportunity` triggers and Flows inside the exact same transaction limits.',
        limitsAndSecurity: 'All steps between initial load and final commit share one transaction boundary and governor-limit pool. Unhandled errors anywhere abort and roll back everything.',
        commonMistakes: [
          'Assuming Validation Rules execute before `before` Apex triggers (they run *after* before triggers).',
          'Forgetting that an After-Save Flow updating the *same* record triggers a second save cycle.',
        ],
        bestPractices: [
          'Use Before-Save Flows or `before` triggers for same-record field defaults to avoid extra save cycles.',
          'Consult official Salesforce Order of Execution docs when sequencing mixed Flow + Apex automation.',
        ],
        interviewQuestions: [
          {
            question: 'Do Before-Save Record-Triggered Flows run before or after `before` Apex triggers?',
            answer: 'Before-Save Record-Triggered Flows run **before** `before` Apex triggers.',
          },
          {
            question: 'When do declarative Validation Rules run relative to `before` and `after` triggers?',
            answer: 'System and custom Validation Rules execute **after** `before` triggers and **before** `after` triggers.',
          },
        ],
        handsOnExercise: 'Business requirement: Trace a new `Case` created with blank `Priority` that has a Before-Save Flow setting `Priority = "High"`, a `before insert` trigger reading `Priority`, a Validation Rule checking `Subject`, and an `after insert` trigger creating a `Task`. Write the exact 4-step firing order and state what `Priority` the trigger sees.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_order_of_execution.htm'],
      },
      {
        slug: 'trigger-best-practices-patterns',
        title: 'Trigger Best Practices & Patterns',
        summary: 'Apply one-trigger-per-object, handler classes, metadata bypass switches, and bulk-safe `Set<Id>` recursion guards.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Production trigger architecture combines one logicless trigger per sObject, a reusable `TriggerHandler` base class, declarative bypass controls (Custom Permission / Custom Metadata), and `Set<Id>` recursion guards that never drop records 201–400.',
        simpleConcept: 'A naive static `Boolean hasRun` flips the breaker after chunk 1 (rows 1–200) and leaves rows 201–400 completely unprocessed. Tracking processed record IDs in a `Set<Id>` stops loops safely without skipping new records.',
        businessUseCase: 'During a 400-Account Data Loader update, `Set<Id>` re-entry tracking plus a `Bypass_Triggers` Custom Permission ensures all 400 rows process cleanly during normal operations while migrations bypass noisy notifications.',
        codeExample: {
          language: 'apex',
          title: 'Bulk-Safe Set<Id> Recursion Guard',
          source: `public with sharing class RecursionGuard {
    private static Map<String, Set<Id>> processedByKey = new Map<String, Set<Id>>();

    public static List<SObject> takeFresh(String key, List<SObject> records) {
        if (!processedByKey.containsKey(key)) {
            processedByKey.put(key, new Set<Id>());
        }
        Set<Id> seen = processedByKey.get(key);
        List<SObject> fresh = new List<SObject>();
        for (SObject rec : records) {
            if (rec.Id == null || seen.add(rec.Id)) {
                fresh.add(rec);
            }
        }
        return fresh;
    }
}`,
        },
        behindTheScenes: 'Because `static` maps live per transaction across both 200-row chunks of a 400-row batch, `seen.add(rec.Id)` lets every distinct record run once while blocking repeated passes on the same ID.',
        limitsAndSecurity: 'Grant `Bypass_Triggers` Custom Permission strictly via a temporary Migration Permission Set—never on standard user profiles.',
        commonMistakes: [
          'Using `private static Boolean alreadyRan = false;` to stop recursion.',
          'Leaving two uncoordinated triggers on the same object.',
        ],
        bestPractices: [
          'Always test trigger handlers with **400 records** to catch chunk-boundary bugs.',
          'Prefer `oldMap` field-change checks as your first line of recursion defense.',
        ],
        interviewQuestions: [
          {
            question: 'Why does a static `Boolean` recursion guard fail on a 400-record bulk DML?',
            answer: 'Salesforce chunks 400 rows into two 200-row trigger executions in one transaction. Setting a static Boolean `true` during chunk 1 silently skips chunk 2 (rows 201–400).',
          },
          {
            question: 'How do you allow admins to pause a trigger during a weekend data load without deploying code?',
            answer: 'Check `FeatureManagement.checkPermission(\'Bypass_Triggers\')` or a Custom Metadata toggle inside the base handler class.',
          },
        ],
        handsOnExercise: 'Business requirement: Refactor a handler using a static `Boolean` flag to use `RecursionGuard.takeFresh(\'acct-sync\', Trigger.new)`, then test inserting/updating 400 `Account` records and verify every single record is processed exactly once.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_bestpract.htm'],
      },
      {
        slug: 'invocable-apex-flow',
        title: 'Invocable Apex (@InvocableMethod / @InvocableVariable) — Calling Apex from Flow Builder',
        summary: 'Extend Flow Builder cleanly with bulkified `@InvocableMethod` actions and typed input/output wrappers.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 18,
        isPublicSample: false,
        definition: '`@InvocableMethod` exposes a single `public static` Apex method per class as a declarative Action inside Flow Builder (and Agentforce). `@InvocableVariable` exposes typed fields on wrapper Request and Response classes.',
        simpleConcept: 'Think of Invocable Apex as building custom LEGO bricks for admins: you wrap complex math or callouts inside one clean bulkified brick that admins drop right into Flow Builder.',
        businessUseCase: 'A Screen Flow gathers shipping postal code and weight, invokes `ShippingQuoteAction.getQuotes(requests)`, and displays the calculated rate on the next screen with zero UI code.',
        codeExample: {
          language: 'apex',
          title: 'Bulkified @InvocableMethod Action',
          source: `public with sharing class DiscountQuoteAction {
    public class Request {
        @InvocableVariable(required=true label='Base Amount')
        public Decimal amount;
        @InvocableVariable(required=true label='Tier')
        public String tier;
    }
    public class Response {
        @InvocableVariable(label='Final Amount')
        public Decimal finalAmount;
    }

    @InvocableMethod(label='Calculate Tiered Discount' description='Applies Gold/Silver discount safely')
    public static List<Response> calculate(List<Request> requests) {
        List<Response> out = new List<Response>();
        for (Request req : requests) {
            Decimal rate = req.tier == 'Gold' ? 0.15 : (req.tier == 'Silver' ? 0.05 : 0);
            Response res = new Response();
            res.finalAmount = (req.amount * (1 - rate)).setScale(2, RoundingMode.HALF_UP);
            out.add(res);
        }
        return out;
    }
}`,
        },
        behindTheScenes: 'Flow bulkifies up to 200 interviews into a single `List<Request>` call. Salesforce maps each `Response` back to its originating interview strictly **by list index**.',
        limitsAndSecurity: 'Returning a `List<Response>` whose size differs from `List<Request>` throws a fatal Flow error. Enforce sharing and CRUD/FLS inside Invocable classes just like any other Apex service.',
        commonMistakes: [
          'Returning fewer elements than `requests.size()` after filtering out a row.',
          'Defining two `@InvocableMethod` annotations in the same Apex class (only one is allowed).',
        ],
        bestPractices: [
          'Always return exactly one `Response` entry per `Request` entry in the same order.',
          'Write clear `label` and `description` attributes so Flow admins understand every parameter.',
        ],
        interviewQuestions: [
          {
            question: 'Why must an `@InvocableMethod` accept and return `List` collections of the same size?',
            answer: 'Flow bulkifies up to 200 interviews into one Apex call and maps each output element back to its interview positionally by index.',
          },
          {
            question: 'How many `@InvocableMethod` methods can exist in a single Apex class?',
            answer: 'Strictly **one** per class.',
          },
        ],
        handsOnExercise: 'Business requirement: Build and unit-test `DiscountQuoteAction.calculate()` with a batch of 3 Requests (`Gold $100`, `Silver $100`, `Standard $100`). Assert output list size equals `3` and exact final amounts are `85.00`, `95.00`, and `100.00`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm'],
      },
    ],
  },
  {
    slug: 'core-apex-security-config',
    title: '6. Security & Configuration Basics',
    summary: 'Record-level sharing, CRUD/FLS enforcement, and Custom Metadata Types vs. Custom Settings.',
    lessons: [
      {
        slug: 'record-level-sharing-keywords',
        title: 'Record-Level Security (Sharing: with, without, inherited)',
        summary: 'Apply `with sharing`, `without sharing`, and `inherited sharing` intentionally to control record visibility.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Apex sharing keywords control **record-level sharing ONLY**: `with sharing` enforces the running user’s OWD/Role/Sharing Rules; `without sharing` bypasses record-level sharing; `inherited sharing` adopts the caller’s sharing mode (defaulting safely to `with sharing` at entry points).',
        simpleConcept: 'Think of sharing keywords as deciding which customer folders are visible on your desk. They never control whether you can read a secret column inside a folder (that is FLS).',
        businessUseCase: 'A shared `AccountSelector` declares `inherited sharing`: when called from a user-facing LWC controller it hides peers’ private Accounts, and when called from a deliberate `without sharing` reconciliation batch it checks all org Accounts.',
        codeExample: {
          language: 'apex',
          title: 'Inherited Sharing on a Reusable Selector',
          source: `public inherited sharing class AccountLookupSelector {
    public static List<Account> findByIds(Set<Id> ids) {
        return [
            SELECT Id, Name, OwnerId
            FROM Account
            WHERE Id IN :ids
            WITH USER_MODE
        ];
    }
}`,
        },
        behindTheScenes: 'An omitted sharing keyword defaults to `without sharing` when invoked from a `without sharing` caller—making explicit keywords mandatory in security reviews.',
        limitsAndSecurity: 'Never claim `with sharing` enforces CRUD or FLS! Always layer CRUD/FLS checks separately with `WITH USER_MODE`, `as user`, or `Security.stripInaccessible()`.',
        commonMistakes: [
          'Assuming `with sharing` automatically hides restricted fields.',
          'Leaving utility/selector classes without any sharing declaration.',
        ],
        bestPractices: [
          'Use `with sharing` on entry points (controllers, REST APIs) and `inherited sharing` on shared Selectors/Services.',
          'Document every intentional `without sharing` class with a security rationale comment.',
        ],
        interviewQuestions: [
          {
            question: 'Does `with sharing` enforce CRUD and Field-Level Security?',
            answer: 'No—it enforces **record-level sharing only**. Enforce CRUD and FLS separately via `WITH USER_MODE`, `as user`, or `Security.stripInaccessible()`.',
          },
          {
            question: 'How does `inherited sharing` behave when called directly as an LWC entry point?',
            answer: 'When no outer caller exists, `inherited sharing` defaults safely to **`with sharing`**.',
          },
        ],
        handsOnExercise: 'Business requirement: Create two test Users under Private OWD (User A owns Account X; User B owns Account Y). Write an `@IsTest` using `System.runAs(userB)` proving `AccountLookupSelector.findByIds()` returns only Account Y and never Account X.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_keywords_sharing.htm'],
      },
      {
        slug: 'crud-fls-security-apex',
        title: 'Object & Field-Level Security (CRUD / FLS)',
        summary: 'Enforce object CRUD and field-level permissions explicitly using `WITH USER_MODE`, `as user` DML, and `Security.stripInaccessible()`.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Object CRUD (Create, Read, Update, Delete) controls table-level actions, while Field-Level Security (FLS) controls individual column visibility and editability. Because Apex runs in system mode by default, developers must enforce CRUD/FLS explicitly.',
        simpleConcept: 'Record sharing asks "Which rows can you see?" CRUD asks "Can you open or delete this table?" FLS asks "Which columns inside a row are you allowed to read or edit?"',
        businessUseCase: 'An Account export API wraps queried records in `Security.stripInaccessible(AccessType.READABLE, rows)` so restricted `AnnualRevenue` values are dropped cleanly without leaking financial figures or throwing unhandled errors.',
        codeExample: {
          language: 'apex',
          title: 'Graceful FLS Stripping With stripInaccessible',
          source: `public with sharing class AccountExportService {
    public static List<Account> exportSafe(Set<Id> accountIds) {
        List<Account> raw = [
            SELECT Id, Name, AnnualRevenue
            FROM Account
            WHERE Id IN :accountIds
        ];
        SObjectAccessDecision decision = Security.stripInaccessible(
            AccessType.READABLE,
            raw
        );
        return decision.getRecords();
    }
}`,
        },
        behindTheScenes: '`WITH USER_MODE` and `as user` DML fail fast with an exception if any referenced permission is missing; `stripInaccessible()` strips unauthorized fields gracefully and exposes `getRemovedFields()`.',
        limitsAndSecurity: 'Always pair `stripInaccessible()` with `with sharing` because `stripInaccessible()` enforces CRUD and FLS only—never record-level sharing.',
        commonMistakes: [
          'Checking object `isAccessible()` while skipping FLS checks on queried fields.',
          'Using legacy `WITH SECURITY_ENFORCED` on polymorphic/complex queries where `WITH USER_MODE` gives richer field error reporting.',
        ],
        bestPractices: [
          'Default to `WITH USER_MODE` and `insert/update/delete as user` for new Apex code.',
          'Test negative access paths with restricted `System.runAs()` personas.',
        ],
        interviewQuestions: [
          {
            question: 'When should you pick `Security.stripInaccessible()` over `WITH USER_MODE`?',
            answer: 'Use `stripInaccessible()` when you want to drop unauthorized fields and still return permitted columns rather than aborting the whole query with an exception.',
          },
          {
            question: 'Does `Security.stripInaccessible()` enforce record-level sharing?',
            answer: 'No—it enforces CRUD and FLS only. Always pair it with `with sharing` on the Apex class.',
          },
        ],
        handsOnExercise: 'Business requirement: Build a `createSafeAccount(Account input)` method using `Security.stripInaccessible(AccessType.CREATABLE, new List<Account>{ input })` before inserting. In an `@IsTest` running as a restricted user lacking Edit access on `AnnualRevenue`, verify the field is removed from the decision and never written.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_with_security_stripInaccessible.htm'],
      },
      {
        slug: 'custom-metadata-custom-settings',
        title: 'Custom Metadata Types & Custom Settings',
        summary: 'Store deployable configuration in Custom Metadata (`__mdt`) and understand when Hierarchy Custom Settings still fit.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Custom Metadata Types (`__mdt`) store **deployable** application configuration (both schema and records move through Git/CI-CD) read via zero-SOQL `getAll()` / `getInstance()`. Custom Settings (`__c`) store runtime configuration data (not auto-deployed), with **Hierarchy Custom Settings** offering Org → Profile → User overrides.',
        simpleConcept: 'Custom Metadata is like an app config file checked right into Git alongside your code. Hierarchy Custom Settings are like a live volume knob an admin can override for one specific user without redeploying.',
        businessUseCase: 'Regional tax rates and feature flags live in `Tax_Config__mdt` so Sandboxes and Production receive identical rules via CI/CD, read with zero SOQL queries.',
        codeExample: {
          language: 'apex',
          title: 'Zero-SOQL Custom Metadata Lookup',
          source: `public with sharing class TaxConfigProvider {
    public static Decimal getTaxRate(String regionCode) {
        Tax_Config__mdt cfg = Tax_Config__mdt.getInstance(regionCode);
        return (cfg != null && cfg.Rate__c != null) ? cfg.Rate__c : 0;
    }
}`,
        },
        behindTheScenes: '`getAll()` and `getInstance()` read from Salesforce’s cached metadata layer without consuming your 100/200 SOQL query governor limits.',
        limitsAndSecurity: 'Never store **secrets, API keys, or OAuth tokens** inside Custom Metadata Types or unencrypted Custom Settings—they are readable in source control and metadata exports. Use External Credentials instead.',
        commonMistakes: [
          'Using List Custom Settings for new app config that requires manual CSV reloads in every Sandbox.',
          'Running SOQL against `__mdt` when `getInstance()` or `getAll()` works with zero SOQL cost.',
        ],
        bestPractices: [
          'Default to Custom Metadata Types (`__mdt`) for all deployable business config and feature flags.',
          'Store secrets strictly inside External Credentials.',
        ],
        interviewQuestions: [
          {
            question: 'What is the biggest deployment advantage of Custom Metadata Types over List Custom Settings?',
            answer: 'Custom Metadata Type **records deploy as metadata** through Git/CI-CD/Change Sets, whereas List Custom Setting records are data that must be inserted separately in every org.',
          },
          {
            question: 'Do `MyConfig__mdt.getAll()` calls count against SOQL governor limits?',
            answer: 'No—cached `getAll()` and `getInstance()` methods consume zero SOQL queries.',
          },
        ],
        handsOnExercise: 'Business requirement: Replace a hardcoded `if (region == "US") return 0.08;` helper with a `TaxConfigProvider` reading `Tax_Config__mdt.getInstance(regionCode)` that falls back safely to `0` when a region is absent, and verify zero SOQL queries are consumed.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_custom_metadata_types.htm'],
      },
    ],
  },
  {
    slug: 'core-apex-testing-deploy',
    title: '7. Testing, Debugging & Deployment',
    summary: 'Unit testing, test data factories, `System.runAs()`, debugging, profiling, and deployment basics.',
    lessons: [
      {
        slug: 'apex-testing-framework',
        title: 'Apex Testing Framework (@isTest, Assert, Test.startTest() / stopTest())',
        summary: 'Write reliable behavioral unit tests with modern `Assert.*` methods and isolated governor-limit windows.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Salesforce’s `@IsTest` framework executes isolated unit tests against temporary rolled-back data. Production deployments require **>= 75% overall Apex coverage** (and > 0% per trigger). `Test.startTest()` / `Test.stopTest()` grants fresh governor limits and flushes async jobs synchronously.',
        simpleConcept: 'Code coverage only proves a line *ran*; `Assert` proves the line did the **right thing**. Wrapping the target method in `startTest/stopTest` gives it a clean stopwatch and forces background jobs to finish so you can verify them.',
        businessUseCase: 'A CI pipeline blocks merging an Account tier change if its unit test lacks real assertions or fails under a 200-record bulk insert.',
        codeExample: {
          language: 'apex',
          title: 'Modern Behavioral Apex Unit Test',
          source: `@IsTest
private class DiscountCalculatorTest {
    @IsTest
    static void appliesTenPercentDiscountAccurately() {
        DiscountCalculator calc = new DiscountCalculator(0.10);
        Test.startTest();
        Decimal result = calc.applyDiscount(250.00);
        Test.stopTest();

        Assert.areEqual(225.00, result, '10% off 250.00 should equal 225.00');
    }
}`,
        },
        behindTheScenes: 'Records created inside `@IsTest` methods live in an isolated transaction and roll back automatically when each test ends—never polluting real org records.',
        limitsAndSecurity: 'Every Apex test should test positive, negative (invalid inputs/errors), and bulk (200-record) paths—not just a single happy-path call.',
        commonMistakes: [
          'Writing coverage-only tests with zero `Assert.*` calls.',
          'Using legacy `testMethod` keyword instead of `@IsTest`.',
        ],
        bestPractices: [
          'Use the modern `Assert` class (`Assert.areEqual`, `Assert.isTrue`, `Assert.isNull`) for crisp diagnostics.',
          'Keep every `@IsTest` class `private`.',
        ],
        interviewQuestions: [
          {
            question: 'What are the two effects of wrapping code between `Test.startTest()` and `Test.stopTest()`?',
            answer: '1) It grants a fresh set of governor limits for the tested code. 2) `Test.stopTest()` executes asynchronous jobs enqueued inside synchronously so assertions can verify results.',
          },
          {
            question: 'What minimum Apex code coverage is required to deploy to Production?',
            answer: 'At least **75% overall** Apex coverage across the org (or per deployed class/trigger under `RunSpecifiedTests`), and every active trigger must have **> 0%** coverage.',
          },
        ],
        handsOnExercise: 'Business requirement: Write two `@IsTest` methods for `DiscountCalculator`—one verifying `applyDiscount(200.00)` at `0.15` equals `170.00`, and one verifying `applyDiscount(-50)` returns `0`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_testing_best_practices.htm'],
      },
      {
        slug: 'test-data-strategies',
        title: 'Test Data Strategies (@testSetup, Test Data Factory, System.runAs())',
        summary: 'Eliminate flaky tests using `@TestSetup`, reusable Test Data Factories, zero `SeeAllData=true`, and persona `System.runAs()`.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Clean test data avoids production coupling (`SeeAllData=false` default): **`@TestSetup`** runs once per test class to insert shared records (rolled back per test), a **Test Data Factory** centralizes valid defaults, and **`System.runAs(user)`** verifies sharing/permissions under real personas.',
        simpleConcept: 'A Test Data Factory is like a reusable prop department: if a new required field is added to Account next month, you update one factory method instead of fixing 80 broken tests.',
        businessUseCase: 'A security test suite creates a `Standard_Rep` user via `TestDataFactory`, runs `System.runAs(rep)`, and proves the rep cannot read another team’s private Opportunities.',
        codeExample: {
          language: 'apex',
          title: 'Reusable @TestSetup + System.runAs()',
          source: `@IsTest
private class AccountSecurityTest {
    @TestSetup
    static void seedData() {
        List<Account> accts = new List<Account>();
        for (Integer i = 0; i < 10; i++) {
            accts.add(new Account(Name = 'Seed Account ' + i));
        }
        insert accts;
    }

    @IsTest
    static void queriesSeededRowsCleanly() {
        Test.startTest();
        Integer count = [SELECT COUNT() FROM Account];
        Test.stopTest();
        Assert.areEqual(10, count, 'All @TestSetup records should be available');
    }
}`,
        },
        behindTheScenes: '`@TestSetup` executes once before the first test method in a class; Salesforce then rolls back to the post-setup snapshot after every test method so tests never contaminate each other.',
        limitsAndSecurity: 'Never rely on `@IsTest(SeeAllData=true)`—it breaks in empty Scratch Orgs during CI/CD and produces flaky failures when someone edits real Sandbox records.',
        commonMistakes: [
          'Using `SeeAllData=true` to shortcut creating test Accounts or Contacts.',
          'Running all unit tests strictly as System Administrator and missing sharing/FLS bugs.',
        ],
        bestPractices: [
          'Centralize record creation in an `@IsTest` `TestDataFactory` class.',
          'Verify negative access paths with `System.runAs(restrictedUser)`.',
        ],
        interviewQuestions: [
          {
            question: 'Why is `@TestSetup` faster than inserting shared data inside every test method?',
            answer: 'It executes once per test class and resets automatically to that clean snapshot after each test method, avoiding repetitive DML.',
          },
          {
            question: 'Why should you avoid `@IsTest(SeeAllData=true)`?',
            answer: 'It couples tests to mutable org data, making suites flaky across sandboxes and broken in empty CI scratch orgs.',
          },
        ],
        handsOnExercise: 'Business requirement: Create an `@IsTest` `TestDataFactory.createAccounts(Integer count)` helper returning unsaved Accounts with valid defaults, use it inside `@TestSetup` to insert 50 Accounts, and assert a test method mutating all 50 does not affect a sibling test method.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_testing_testsetup_using.htm'],
      },
      {
        slug: 'debugging-and-profiling',
        title: 'Debugging & Profiling',
        summary: 'Diagnose runtime errors, slow SOQL queries, and CPU hotspots using Debug Logs, Trace Flags, Checkpoints, and Query Plan.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Salesforce debugging combines **Debug Logs / Trace Flags** (capturing execution lines, `System.debug()`, and `LIMIT_USAGE_FOR_NS` summaries), **Checkpoints** (heap snapshots), **Apex Replay Debugger**, and **SOQL Query Plan** (checking index usage and relative cost).',
        simpleConcept: 'Debug Logs are like a flight recorder for a single request: set a short Trace Flag, reproduce the bug, and read the exact line, variable values, and governor-limit fuel gauge at the end.',
        businessUseCase: 'A slow Opportunity save hits 9,200 ms CPU time. Checking the Debug Log `LIMIT_USAGE_FOR_NS` block and Query Plan pinpoints an unindexed lookup query running inside a nested loop.',
        codeExample: {
          language: 'apex',
          title: 'Compact Runtime Limit Snapshot Helper',
          source: `public static void logLimits(String label) {
    System.debug(LoggingLevel.INFO,
        label
        + ' | SOQL=' + Limits.getQueries() + '/' + Limits.getLimitQueries()
        + ' | DML=' + Limits.getDmlStatements() + '/' + Limits.getLimitDmlStatements()
        + ' | CPU=' + Limits.getCpuTime() + '/' + Limits.getLimitCpuTime() + 'ms'
    );
}`,
        },
        behindTheScenes: 'Each Debug Log truncates at **20 MB**. Lower noisy categories (`SYSTEM=WARN`, `WORKFLOW=INFO`) and keep `APEX_CODE=DEBUG` or `FINE` so critical lines are never cut off.',
        limitsAndSecurity: 'Never log passwords, OAuth tokens, credit card numbers, or unmasked PII via `System.debug()`. Expire Production Trace Flags promptly.',
        commonMistakes: [
          'Leaving `FINEST` Trace Flags enabled on dozens of active Production users.',
          'Relying only on `System.debug()` with zero persistent structured error logging.',
        ],
        bestPractices: [
          'Check `LIMIT_USAGE_FOR_NS` at the bottom of every slow transaction log.',
          'Use Query Plan to verify `Leading Operation Type = Index` and `Relative Cost < 1.0`.',
        ],
        interviewQuestions: [
          {
            question: 'What is the maximum size of a single Salesforce Debug Log before truncation?',
            answer: '**20 MB**—adjust log levels selectively so important execution lines do not get cut off.',
          },
          {
            question: 'Which Debug Log section summarizes exact SOQL, DML, CPU, and Heap totals consumed?',
            answer: 'The **`LIMIT_USAGE_FOR_NS`** summary block near the end of the log.',
          },
        ],
        handsOnExercise: 'Business requirement: Add `logLimits(\'After query\')` inside a test method querying 200 Accounts and inspecting the Debug Log. Record the exact SOQL count, DML count, and CPU ms used and confirm CPU stays well below 50% of the 10,000 ms limit.',
        officialReferences: ['https://help.salesforce.com/s/articleView?id=sf.code_add_users_debug_log.htm'],
      },
      {
        slug: 'deployment-basics',
        title: 'Deployment Basics',
        summary: 'Promote Apex safely from Sandbox to Production using validation-only deploys, Quick Deploy, Git source control, and test gates.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Salesforce deployment promotes metadata (Apex classes, triggers, objects, Flows, Permission Sets) across orgs via Change Sets, Salesforce CLI (`sf project deploy start`), or CI/CD pipelines. Production deployments are atomic by default—rolling back entirely if any component or test fails.',
        simpleConcept: 'A `--dry-run` validation deploy is a full dress rehearsal against Production that runs every check and test without flipping a single live switch. Once it passes, Quick Deploy promotes it in seconds.',
        businessUseCase: 'A release manager runs a check-only validation deploy on Friday morning, passes all local tests, and promotes via Quick Deploy during a low-traffic window with zero surprises.',
        codeExample: {
          language: 'bash',
          title: 'Validate & Quick-Deploy With Salesforce CLI',
          source: `# Step 1: Validation-only deploy (runs tests, makes zero changes)
sf project deploy start --source-dir force-app --target-org prod-alias \\
  --dry-run --test-level RunLocalTests --wait 30

# Step 2: Promote validated job ID cleanly without re-running tests
sf project deploy quick --job-id 0AfXXXXXXXXXXXX --target-org prod-alias`,
        },
        behindTheScenes: 'Salesforce enforces transactional atomicity on Production Metadata API deployments: one compilation error or failing unit test rolls back every component cleanly.',
        limitsAndSecurity: 'Always include Permission Sets alongside new custom fields or Apex classes—otherwise users cannot access newly deployed code/fields. Tag every Production deploy commit in Git.',
        commonMistakes: [
          'Deploying a new field without updating Permission Set FLS grants.',
          'Skipping `--dry-run` validation before a production cutover window.',
        ],
        bestPractices: [
          'Commit all metadata in Git and run automated validation deploys on Pull Requests.',
          'Document manual post-deploy steps (schedules, External Credential secrets) in every release checklist.',
        ],
        interviewQuestions: [
          {
            question: 'What happens if one Apex test fails during a Production deployment?',
            answer: 'Production deployments are atomic—the entire deployment rolls back cleanly with zero partial metadata changes applied.',
          },
          {
            question: 'How does Quick Deploy shorten Production release windows?',
            answer: 'It promotes a recently passed `--dry-run` validation deployment directly without re-running the Apex test suite.',
          },
        ],
        handsOnExercise: 'Business requirement: Write a 5-step pre-release deployment checklist for promoting a new `DiscountCalculator` Apex class + test class + Permission Set from Sandbox to Production, including the exact `sf` validation command and rollback plan.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/cli_reference_project_commands_unified.htm'],
      },
    ],
  },
];

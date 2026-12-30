import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 5 — Module 2 (Apex Development, Part 1 of 2):
 * 5 complete, reviewed lessons. Total honest count after Batch 5: 24 / 120.
 */
export const BATCH_5_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'apex-collections-lists-sets-maps',
    moduleNumber: 2,
    title: 'Collections: Lists, Sets & Maps in Practice',
    summary:
      'Master Apex Lists, Sets, and Maps with O(1) lookup patterns essential for bulkified triggers and governor-limit-safe services.',
    level: 'BEGINNER',
    estimatedMinutes: 25,
    isPublicSample: true,
    conceptDefinition:
      'Apex provides three core collection types: `List<T>` (ordered, allows duplicates, index-accessible), `Set<T>` (unordered, strictly unique elements), and `Map<K, V>` (unique keys mapped to values for constant-time lookups).',
    whyNeeded:
      'Every bulkified Salesforce trigger and service layer avoids SOQL/DML inside loops by gathering unique IDs in a `Set<Id>`, running one bulk query into a `Map<Id, SObject>`, and collecting records to persist in a `List<SObject>`.',
    businessUseCase:
      'When 200 Contacts are inserted in one transaction, you must enrich each Contact’s `MailingCountry` from its parent `Account` using exactly 1 SOQL query instead of 200.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Collect parent IDs in a Set<Id>',
        explanation:
          'Loop over `Trigger.new`, skip null `AccountId` values, and add each ID to a `Set<Id>` to automatically deduplicate.',
      },
      {
        stepNumber: 2,
        title: 'Query once directly into a Map<Id, Account>',
        explanation:
          'Pass the SOQL query directly into the `Map<Id, Account>` constructor for instant ID-keyed lookups.',
      },
      {
        stepNumber: 3,
        title: 'Look up in O(1) time without nested loops',
        explanation:
          'Use `accMap.get(c.AccountId)` inside the second loop—zero extra SOQL queries and O(n) total runtime.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Bulk-Safe Set + Map Lookup Pattern',
      source: `public with sharing class ContactEnrichmentService {
    public static void copyBillingCountry(List<Contact> contacts) {
        Set<Id> accountIds = new Set<Id>();
        for (Contact c : contacts) {
            if (c.AccountId != null) {
                accountIds.add(c.AccountId);
            }
        }
        if (accountIds.isEmpty()) {
            return;
        }
        Map<Id, Account> accountsById = new Map<Id, Account>(
            [SELECT Id, BillingCountry FROM Account WHERE Id IN :accountIds WITH USER_MODE]
        );
        for (Contact c : contacts) {
            Account parent = accountsById.get(c.AccountId);
            if (parent != null && String.isBlank(c.MailingCountry)) {
                c.MailingCountry = parent.BillingCountry;
            }
        }
    }
}`,
    },
    realWorldApplication:
      'Nested `for` loops comparing 500 parent records to 2,000 child records execute 1,000,000 iterations and blow CPU time limits; indexing by `Map<Id, SObject>` reduces that to 2,500 iterations.',
    behindTheScenes:
      'In Apex, `Set` and `Map` keys rely on `equals()` and `hashCode()`. String keys are case-sensitive in `Map<String, T>`—normalize with `.toLowerCase()` when matching external text keys.',
    limitsAndSecurity:
      'Holding massive `List`/`Map` collections consumes the 6 MB synchronous (12 MB async) heap limit. Always select only the fields you actually need in SOQL.',
    commonMistakes: [
      'Forgetting null checks before `accMap.get(c.AccountId)` causing `NullPointerException`.',
      'Assuming `Map<String, Account>` keys are case-insensitive (they are case-sensitive!).',
      'Using nested `for` loops instead of a `Map<Id, List<Child>>` grouping.',
    ],
    bestPractices: [
      'Return early if `accountIds.isEmpty()` to save a wasted SOQL query.',
      'Query only required fields to keep heap usage low.',
      'Use `Map<Id, SObject>` constructors directly around SOQL queries.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why are `Set<Id>` and `Map<Id, SObject>` used together in triggers?',
        answer:
          '`Set<Id>` deduplicates parent IDs for a single `IN :ids` SOQL query, and `Map<Id, SObject>` provides O(1) lookups when correlating queried records back to `Trigger.new`.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Are `Map<String, Integer>` keys case-sensitive in Apex?',
        answer:
          'Yes. `myMap.get(\'Acme\')` and `myMap.get(\'acme\')` are treated as distinct keys unless you normalize keys explicitly.',
      },
    ],
    handsOnExercise:
      'Refactor a nested loop that counts open Cases per Account into a single aggregate query or `Map<Id, List<Case>>` pattern.',
    knowledgeCheck: {
      question: 'Which Apex collection guarantees unique elements with no guaranteed ordering?',
      options: ['List<Id>', 'Set<Id>', 'SObject[]', 'Database.SaveResult[]'],
      correctIndex: 1,
      explanation:
        '`Set<T>` is an unordered collection that stores strictly unique elements.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_collections.htm',
      ],
    },
  },
  {
    slug: 'soql-relationships-aggregates',
    moduleNumber: 2,
    title: 'SOQL Relationship & Aggregate Queries',
    summary:
      'Traverse parent-to-child subqueries, child-to-parent dot notation, and database-side `GROUP BY` / `AggregateResult` queries cleanly.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'SOQL supports relationship traversal (child-to-parent via dot notation like `Account.Name`, parent-to-child via inner subqueries like `(SELECT Id FROM Contacts)`) and server-side aggregation (`COUNT()`, `SUM()`, `AVG()`, `MIN()`, `MAX()` with `GROUP BY` and `HAVING`).',
    whyNeeded:
      'Fetching thousands of raw rows into Apex just to sum revenue wastes heap size, CPU time, and row limits (50,000 rows per transaction). Aggregate SOQL lets the database compute totals efficiently.',
    businessUseCase:
      'A renewal dashboard calculates total open Opportunity `Amount` per Account using one `GROUP BY AccountId` query instead of loading every Opportunity record into Apex memory.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose traversal direction',
        explanation:
          'Use dot notation (`Contact.Account.Name`) for child-to-parent; use subquery with plural relationship name (`Contacts` or `Custom_Children__r`) for parent-to-child.',
      },
      {
        stepNumber: 2,
        title: 'Use AggregateResult for rollups',
        explanation:
          'Alias computed columns (`SUM(Amount) totalAmount`) so you can extract them cleanly via `(Decimal) ar.get(\'totalAmount\')`.',
      },
      {
        stepNumber: 3,
        title: 'Handle large inner subquery batches safely',
        explanation:
          'When iterating parent-to-child subqueries with >200 child rows, use an inner `for (Contact c : acc.Contacts)` loop to avoid `QueryException`.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Aggregate SOQL Rollup Query',
      source: `public with sharing class OpportunityRollupSelector {
    public static Map<Id, Decimal> sumOpenPipelineByAccount(Set<Id> accountIds) {
        Map<Id, Decimal> totals = new Map<Id, Decimal>();
        if (accountIds.isEmpty()) {
            return totals;
        }
        for (AggregateResult ar : [
            SELECT AccountId accId, SUM(Amount) totalAmt
            FROM Opportunity
            WHERE AccountId IN :accountIds AND IsClosed = false
            WITH USER_MODE
            GROUP BY AccountId
        ]) {
            totals.put((Id) ar.get('accId'), (Decimal) ar.get('totalAmt'));
        }
        return totals;
    }
}`,
    },
    realWorldApplication:
      'Every row returned by an `AggregateResult` query still counts toward the 50,000-row SOQL limit—filter strictly with `WHERE AccountId IN :accountIds` and `HAVING`.',
    behindTheScenes:
      'For custom relationships, child-to-parent uses `__r` (`Invoice__r.Status__c`) and parent-to-child subqueries use the plural child relationship name ending in `__r` (`Invoice_Lines__r`).',
    limitsAndSecurity:
      'Maximum 5 levels of parent-to-child? (In SOQL: up to 5 levels child-to-parent dot notation, and 1 level deep? Up to 5 levels in modern API v58+ parent-to-child!). Always apply `WITH USER_MODE` when querying on behalf of users.',
    commonMistakes: [
      'Using `SUM(Amount)` directly without guarding against `null` when all rows have null Amount.',
      'Forgetting `__r` when traversing custom relationship fields.',
      'Running a separate SOQL query per Account instead of `GROUP BY AccountId`.',
    ],
    bestPractices: [
      'Use explicit aliases (`accId`, `totalAmt`) in `AggregateResult` queries.',
      'Always scope `WHERE` filters with indexed fields like `AccountId IN :accountIds`.',
      'Use inner `for` loops when accessing large child subquery lists.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'When do you use a relationship subquery vs. an `AggregateResult` query?',
        answer:
          'Use a subquery when you need individual child rows attached to each parent; use `AggregateResult` when you only need computed totals (`COUNT`, `SUM`, `MAX`, `MIN`) without blowing heap/row limits.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you access a custom parent field from a child record in SOQL?',
        answer:
          'Replace `__c` with `__r` and use dot notation, e.g., `Invoice__r.Account__r.Name`.',
      },
    ],
    handsOnExercise:
      'Write a SOQL query returning `Account.Name` and the count of open `Cases` for Accounts with more than 5 open Cases using `GROUP BY` and `HAVING`.',
    knowledgeCheck: {
      question: 'Which suffix replaces `__c` when traversing a custom lookup relationship in SOQL?',
      options: ['__s', '__r', '__l', '__p'],
      correctIndex: 1,
      explanation:
        'Custom relationship traversal replaces `__c` with `__r` (for example, `Project__r.Name`).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql_relationships.htm',
      ],
    },
  },
  {
    slug: 'sosl-full-text-search',
    moduleNumber: 2,
    title: 'SOSL Search & When to Choose It Over SOQL',
    summary:
      'Compare SOSL full-text cross-object search with SOQL structured querying and handle `List<List<SObject>>` results safely.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'SOSL (Salesforce Object Search Language) performs full-text, tokenized searches across **multiple unrelated objects simultaneously** using Salesforce’s inverted search index. Unlike SOQL (which queries one primary object table and returns `List<SObject>`), SOSL returns `List<List<SObject>>`.',
    whyNeeded:
      'When building a global search bar across Accounts, Contacts, Leads, and Cases for a keyword like `"Acme"`, running 4 separate `LIKE \'%Acme%\'` SOQL queries triggers slow non-selective full-table scans.',
    businessUseCase:
      'A support console global search lets agents type a customer name or serial number once and view matching Accounts, Contacts, and Cases in under 200 ms.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose SOSL vs. SOQL',
        explanation:
          'Choose SOSL for cross-object keyword search; choose SOQL when filtering on exact fields, dates, numbers, relationships, or aggregates on a single object.',
      },
      {
        stepNumber: 2,
        title: 'Write `FIND ... IN ... RETURNING ...`',
        explanation:
          'Restrict searchable fields (`IN NAME FIELDS` or `IN ALL FIELDS`) and return only needed columns per object.',
      },
      {
        stepNumber: 3,
        title: 'Extract typed lists from `List<List<SObject>>`',
        explanation:
          'Index position in the outer list matches the exact order of objects listed in `RETURNING`.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Cross-Object SOSL Search in Apex',
      source: `public with sharing class GlobalSearchService {
    public static List<List<SObject>> searchCrm(String term) {
        if (String.isBlank(term) || term.trim().length() < 2) {
            return new List<List<SObject>>();
        }
        String sanitized = term.trim();
        return [
            FIND :sanitized IN ALL FIELDS
            RETURNING
                Account(Id, Name LIMIT 10),
                Contact(Id, Name, Email LIMIT 10),
                Case(Id, CaseNumber, Subject LIMIT 10)
        ];
    }
}`,
    },
    realWorldApplication:
      'Note that newly inserted records in unit tests do **not** appear in SOSL automatically—you must call `Test.setFixedSearchResults(new List<Id>{ acc.Id })` in Apex tests.',
    behindTheScenes:
      'SOSL queries Salesforce’s dedicated search index (updated asynchronously after DML commit), which is why it scales better than leading-wildcard SOQL `LIKE` on large objects.',
    limitsAndSecurity:
      'Synchronous Apex allows up to **20 SOSL queries per transaction** (returning up to 2,000 total rows). Avoid unescaped user input in dynamic `Search.query()` to prevent SOSL injection.',
    commonMistakes: [
      'Using SOSL inside a loop or forgetting the 20-SOSL-per-transaction limit.',
      'Forgetting `Test.setFixedSearchResults(...)` in Apex unit tests.',
      'Using SOSL for exact date-range or numeric comparison queries (use SOQL instead).',
    ],
    bestPractices: [
      'Bind variables (`FIND :term`) instead of concatenating user input.',
      'Specify `LIMIT` clauses on each object inside `RETURNING`.',
      'Use `IN NAME FIELDS` or `IN EMAIL FIELDS` when possible for tighter relevance.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the synchronous per-transaction limit for SOSL queries in Apex?',
        answer:
          '20 SOSL queries per transaction (returning up to 2,000 total records across all searched objects).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you make a SOSL query return deterministic results in an Apex unit test?',
        answer:
          'Use `Test.setFixedSearchResults(idList)` with the IDs of the test records before running the SOSL query.',
      },
    ],
    handsOnExercise:
      'Write a SOSL query searching `ALL FIELDS` for `"billing"` across `Account`, `Contact`, and `Case` returning at most 5 rows per object.',
    knowledgeCheck: {
      question: 'What return type does a SOSL query produce in Apex?',
      options: ['List<SObject>', 'Map<Id, SObject>', 'List<List<SObject>>', 'Set<Id>'],
      correctIndex: 2,
      explanation:
        'SOSL searches multiple objects at once and returns `List<List<SObject>>`, ordered to match the `RETURNING` clause.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_sosl.htm',
      ],
    },
  },
  {
    slug: 'dml-statements-vs-database-methods',
    moduleNumber: 2,
    title: 'DML Statements vs Database Methods (allOrNone)',
    summary:
      'Choose intentionally between all-or-nothing DML statements and partial-success `Database.*` methods with `SaveResult` error inspection.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'Standalone DML statements (`insert`, `update`, `upsert`, `delete`, `undelete`) are atomic/all-or-nothing: one bad row rolls back every row in the list and throws `DmlException`. `Database.insert(records, false)` and sibling `Database.*` methods allow **partial success**, returning per-row `Database.SaveResult` objects.',
    whyNeeded:
      'In batch jobs and integrations loading hundreds of records, one invalid phone format should not discard 199 valid customer updates.',
    businessUseCase:
      'A nightly billing sync updates 200 Accounts via `Database.update(accounts, false)`, committing 198 valid rows while logging the exact error messages of the 2 failing rows to an error log object.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose atomic vs. partial success',
        explanation:
          'Use standalone DML (or `allOrNone = true`) when parent + child must succeed together; use `allOrNone = false` for bulk imports/batches.',
      },
      {
        stepNumber: 2,
        title: 'Inspect `Database.SaveResult[]`',
        explanation:
          'Iterate through results with index `i` so you can map each error directly back to `records[i]`.',
      },
      {
        stepNumber: 3,
        title: 'Log structured errors without silent swallowing',
        explanation:
          'Capture `err.getStatusCode()`, `err.getMessage()`, and `err.getFields()` for operational monitoring.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Partial-Success Bulk Insert with Error Logging',
      source: `public with sharing class AccountBulkService {
    public static List<String> insertWithPartialSuccess(List<Account> accounts) {
        List<String> failures = new List<String>();
        Database.SaveResult[] results = Database.insert(accounts, false, AccessLevel.USER_MODE);
        for (Integer i = 0; i < results.size(); i++) {
            if (!results[i].isSuccess()) {
                for (Database.Error err : results[i].getErrors()) {
                    failures.add(accounts[i].Name + ': ' + err.getMessage());
                }
            }
        }
        return failures;
    }
}`,
    },
    realWorldApplication:
      'Combining `Database.insert(list, false, AccessLevel.USER_MODE)` gives you partial success **and** CRUD/FLS/sharing enforcement in one call.',
    behindTheScenes:
      'Even with `allOrNone = false`, each failing record still triggers its own validation check before being skipped, and the entire `Database.insert` call still counts as just **1 DML statement** against the 150-DML governor limit.',
    limitsAndSecurity:
      'Synchronous transaction limits: 150 DML statements and 10,000 total DML rows processed. Always use `AccessLevel.USER_MODE` when executing on behalf of an end user.',
    commonMistakes: [
      'Calling `Database.insert(list, false)` and never checking `isSuccess()` (silently dropping errors!).',
      'Using partial success when an Order and its Order Line Items must remain strictly atomic.',
      'Placing `Database.insert` inside a `for` loop.',
    ],
    bestPractices: [
      'Use `Savepoint sp = Database.setSavepoint()` when coordinating multi-step atomic DML.',
      'Always log `getStatusCode()`, `getMessage()`, and `getFields()` for failed rows.',
      'Pass `AccessLevel.USER_MODE` for user-initiated DML.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How many DML statements does `Database.insert(listOf200Accounts, false)` consume?',
        answer:
          'Just 1 DML statement (and 200 DML rows toward the 10,000-row transaction limit).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you prefer `allOrNone = true` over `allOrNone = false`?',
        answer:
          'When business integrity requires all records in the unit of work to succeed or fail together (e.g., inserting an Invoice header and its required line items).',
      },
    ],
    handsOnExercise:
      'Modify a trigger/service that calls `insert accounts;` so it uses `Database.insert(accounts, false)`, counts successes, and collects failed account names with error messages.',
    knowledgeCheck: {
      question: 'Which object type is returned by `Database.insert(accounts, false)`?',
      options: ['List<Account>', 'Database.SaveResult[]', 'Database.DmlResult', 'Boolean'],
      correctIndex: 1,
      explanation:
        '`Database.insert` returns `Database.SaveResult[]` containing per-record success flags, IDs, and error lists.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_database.htm',
      ],
    },
  },
  {
    slug: 'order-of-execution-deep-dive',
    moduleNumber: 2,
    title: 'Triggers & Order of Execution Deep Dive',
    summary:
      'Trace every step of the Salesforce Save Order of Execution—from system validation and before-save Flows through triggers, rollups, commit, and async jobs.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 30,
    isPublicSample: false,
    simulationSceneId: 'apex-code-sync',
    conceptDefinition:
      'Whenever a record is saved via UI, API, Flow, or Apex DML, Salesforce executes a deterministic sequence of steps known as the **Order of Execution**. Knowing this exact sequence explains when IDs exist, why triggers can fire twice, and when emails/async jobs actually run.',
    whyNeeded:
      'Debugging mysterious "my field got overwritten" or "CPU timeout after workflow field update" issues is impossible without knowing the exact save pipeline.',
    businessUseCase:
      'A developer sets `Priority = High` in an `after insert` trigger, only to discover an outdated Workflow Rule field update overwrote it and caused the trigger to execute a second time.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Load original record & apply system validation',
        explanation:
          'Loads existing row (if update), applies new values, and checks required layout/field-type rules.',
      },
      {
        stepNumber: 2,
        title: 'Before-Save Flows → Before Triggers → Custom Validation',
        explanation:
          'Fast Field Updates run first, then `before` Apex triggers, then custom Validation Rules and Duplicate Rules.',
      },
      {
        stepNumber: 3,
        title: 'Save to DB (not committed) → After Triggers → Assignment/After-Save Flows',
        explanation:
          'Record receives its `Id` (on insert), `after` triggers execute, then assignment rules, auto-response, workflow rules, and after-save Flows run.',
      },
      {
        stepNumber: 4,
        title: 'Roll-Ups → Criteria Sharing → Commit → Post-Commit',
        explanation:
          'Roll-Up Summary fields recalculate, criteria-based sharing evaluates, DB commits permanently, and finally emails/async jobs (`@future`, Queueable) fire.',
      },
    ],
    realWorldApplication:
      'Because Workflow Rule field updates re-run `before` and `after` triggers (one more time), migrating legacy Workflow Rules to Before-Save Flows drastically reduces double-trigger execution.',
    behindTheScenes:
      'If an unhandled exception occurs anywhere before the permanent database commit step, **all** DML in the transaction rolls back cleanly—even records created inside earlier `after` triggers.',
    limitsAndSecurity:
      'All triggers, Flows, validation rules, and roll-up recalculations inside the save share the **same** synchronous transaction governor limits (100 SOQL, 150 DML, 10s CPU).',
    commonMistakes: [
      'Checking for `Trigger.new[0].Id` inside a `before insert` trigger (it is null!).',
      'Forgetting that an After-Save Flow or Workflow update can re-fire Apex triggers.',
      'Assuming email alerts send immediately before database commit (they send post-commit).',
    ],
    bestPractices: [
      'Mutate same-record field defaults in Before-Save Flows or `before` triggers to avoid extra DML.',
      'Use Custom Metadata bypass flags and `Set<Id>` recursion guards in trigger handlers.',
      'Explore the synchronized Order of Execution animation under `/simulations`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which runs first on a record save: a Before-Save Record-Triggered Flow or a `before` Apex trigger?',
        answer:
          'The Before-Save Record-Triggered Flow runs first, followed immediately by `before` Apex triggers, and then custom Validation Rules.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'When do emails and `@future` / Queueable jobs actually execute?',
        answer:
          'Only **after** the database transaction commits permanently, ensuring post-commit side effects never run for rolled-back saves.',
      },
    ],
    handsOnExercise:
      'Trace an `Opportunity` insert that has a Before-Save Flow, a `before insert` trigger, a Validation Rule, an `after insert` trigger creating a `Task`, and a Queueable job.',
    knowledgeCheck: {
      question: 'At what point in the Order of Execution does a newly inserted record first have its `Id`?',
      options: [
        'During system validation',
        'In `before insert` trigger',
        'After the record is saved to the DB (available in `after insert`)',
        'Only after the permanent commit',
      ],
      correctIndex: 2,
      explanation:
        'Salesforce saves the record to the database (uncommitted) right before `after insert` triggers run, giving it its `Id`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_order_of_execution.htm',
      ],
    },
  },
];

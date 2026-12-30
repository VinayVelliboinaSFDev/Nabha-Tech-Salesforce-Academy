export type ChallengeDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface QuizQuestionDef {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number; // NEVER returned before submission!
  explanation: string; // NEVER returned before submission!
}

export interface QuizDef {
  slug: string;
  title: string;
  category: string;
  difficulty: ChallengeDifficulty;
  passPercent: number;
  summary: string;
  questions: QuizQuestionDef[];
}

export interface CodingTestRule {
  id: string;
  label: string;
  isHidden: boolean;
  /** Safe regex pattern evaluated against stripped source (never eval'd). */
  kind: 'mustMatch' | 'mustNotMatch';
  pattern: string;
  flags?: string;
  failureHint: string;
  /** Only returned for public tests; NEVER leaked for hidden tests. */
  expectedDescription?: string;
}

export interface CodingChallengeDef {
  slug: string;
  title: string;
  category: string;
  difficulty: ChallengeDifficulty;
  summary: string;
  prompt: string;
  starterCode: string;
  /** Unlocks `bulk_master` achievement when passed. */
  tags: string[];
  tests: CodingTestRule[];
}

export const QUIZZES: ReadonlyArray<QuizDef> = [
  {
    slug: 'apex-governor-limits',
    title: 'Apex & Governor Limits',
    category: 'Apex',
    difficulty: 'BEGINNER',
    passPercent: 70,
    summary: 'Verify your understanding of multi-tenant synchronous & async limits and bulk-safe patterns.',
    questions: [
      {
        id: 'q1',
        prompt: 'What is the synchronous per-transaction SOQL query limit in Apex?',
        options: ['50', '100', '150', '200'],
        correctIndex: 1,
        explanation: 'Synchronous Apex allows up to 100 SOQL queries per transaction; asynchronous Apex allows 200.',
      },
      {
        id: 'q2',
        prompt: 'Which collection is best for storing unique record IDs before running a single bulk SOQL query?',
        options: ['List<Id>', 'Set<Id>', 'Map<Integer, String>', 'String[]'],
        correctIndex: 1,
        explanation: 'A Set<Id> enforces uniqueness and works directly with `IN :idSet` bind filters.',
      },
      {
        id: 'q3',
        prompt: 'What happens if you place a DML statement inside a loop over 200 records?',
        options: [
          'Salesforce automatically merges them into one DML call.',
          'It throws a LimitException after 150 DML statements and rolls back the transaction.',
          'It silently skips the remaining 50 records.',
          'It switches the transaction to asynchronous mode.',
        ],
        correctIndex: 1,
        explanation: 'The synchronous DML statement limit is 150 per transaction, so record 151 triggers LimitException.',
      },
      {
        id: 'q4',
        prompt: 'Which DML option enables partial success when inserting a list of records?',
        options: [
          'insert listOfRecords;',
          'Database.insert(listOfRecords, false);',
          'Database.save(listOfRecords, true);',
          'upsert listOfRecords;',
        ],
        correctIndex: 1,
        explanation: 'Passing `allOrNone = false` to `Database.insert` commits valid records and returns `SaveResult` errors for failed ones.',
      },
    ],
  },
  {
    slug: 'salesforce-security-layers',
    title: 'Salesforce Security Layers',
    category: 'Security',
    difficulty: 'INTERMEDIATE',
    passPercent: 75,
    summary: 'Distinguish CRUD, FLS, OWD, Sharing Rules, and `WITH USER_MODE` accurately.',
    questions: [
      {
        id: 'q1',
        prompt: 'Which security layer controls whether a user can see specific rows owned by another user?',
        options: ['Field-Level Security (FLS)', 'Object CRUD', 'Record-Level Sharing', 'Page Layout'],
        correctIndex: 2,
        explanation: 'Record-Level Sharing (OWD, Role Hierarchy, Sharing Rules, Manual/Apex Sharing) governs row visibility.',
      },
      {
        id: 'q2',
        prompt: 'If Account OWD is Public Read/Write, can a Sharing Rule hide VIP accounts from junior reps?',
        options: [
          'Yes, criteria-based sharing rules override OWD.',
          'No, sharing mechanisms can only grant additional access—never restrict OWD.',
          'Yes, using a Role Hierarchy exclusion.',
          'Only if the user has a Permission Set Group.',
        ],
        correctIndex: 1,
        explanation: 'OWD sets the most restrictive baseline. To restrict rows, lower OWD to Private first and share outward.',
      },
      {
        id: 'q3',
        prompt: 'What does `WITH USER_MODE` enforce in modern SOQL queries?',
        options: [
          'Only record-level sharing',
          'Only field-level security',
          'CRUD, FLS, and record-level sharing together',
          'Only Custom Metadata visibility',
        ],
        correctIndex: 2,
        explanation: '`WITH USER_MODE` enforces CRUD, FLS, and record-level sharing consistently across SOQL queries.',
      },
      {
        id: 'q4',
        prompt: 'How do you safely pass user input into a dynamic SOQL query?',
        options: [
          'String concatenation inside quotes',
          'Bind variables with `Database.queryWithBinds()` (and allowlist dynamic field names)',
          'Base64-encoding the input',
          'Using `without sharing`',
        ],
        correctIndex: 1,
        explanation: 'Bind variables prevent SOQL injection; dynamic identifiers (like ORDER BY fields) must be allowlisted.',
      },
    ],
  },
  {
    slug: 'async-apex-transactions',
    title: 'Async Apex & Transaction Boundaries',
    category: 'Async Apex',
    difficulty: 'ADVANCED',
    passPercent: 75,
    summary: 'Master Batch Apex chunk resets, Queueable chaining, Finalizers, and QueryLocator limits.',
    questions: [
      {
        id: 'q1',
        prompt: 'When do governor limits reset inside a Batch Apex job processing 10,000 records with scope size 200?',
        options: [
          'Only once at start()',
          'Every execute() chunk runs in its own transaction with fresh limits',
          'Only after finish() completes',
          'Never; all 10,000 records share 100 SOQL queries',
        ],
        correctIndex: 1,
        explanation: 'start(), each execute() chunk, and finish() each execute in a separate transaction with reset async limits.',
      },
      {
        id: 'q2',
        prompt: 'What is the maximum number of records returned by `Database.QueryLocator` in Batch `start()`?',
        options: ['50,000', '500,000', '5 million', '50 million'],
        correctIndex: 3,
        explanation: '`Database.QueryLocator` bypasses the 50,000-row SOQL limit and supports up to 50 million records.',
      },
      {
        id: 'q3',
        prompt: 'Which interface lets a recovery transaction run even after a Queueable throws an unhandled exception?',
        options: ['Database.Stateful', 'System.Finalizer', 'Database.AllowsCallouts', 'Schedulable'],
        correctIndex: 1,
        explanation: 'Attaching a `Finalizer` via `System.attachFinalizer(this)` runs recovery logic in a separate transaction.',
      },
      {
        id: 'q4',
        prompt: 'Which variables are preserved across Batch `execute()` chunks when implementing `Database.Stateful`?',
        options: ['Static variables only', 'Instance member variables only', 'Local loop variables', 'None'],
        correctIndex: 1,
        explanation: '`Database.Stateful` serializes instance variables between chunks; static variables are always reset per transaction.',
      },
    ],
  },
];

export const CODING_CHALLENGES: ReadonlyArray<CodingChallengeDef> = [
  {
    slug: 'bulk-safe-account-contact-sync',
    title: 'Bulk-Safe Account Query & Map',
    category: 'Apex',
    difficulty: 'BEGINNER',
    tags: ['bulkification', 'soql'],
    summary: 'Collect AccountIds into a Set, query once outside the loop, and store results in a Map.',
    prompt:
      'Write a bulk-safe Apex snippet inside `syncContacts(List<Contact> contacts)` that collects non-null `AccountId` values into a `Set<Id>`, runs **one** SOQL query outside any `for` loop, and stores the Accounts in a `Map<Id, Account>` using `WITH USER_MODE`.',
    starterCode: `public with sharing class ContactSyncService {
    public static void syncContacts(List<Contact> contacts) {
        // TODO: 1) Collect AccountId values into a Set<Id>
        // TODO: 2) Query Accounts ONCE outside the loop with WITH USER_MODE
        // TODO: 3) Store in a Map<Id, Account> for O(1) lookup
    }
}`,
    tests: [
      {
        id: 'pub-1',
        label: 'Uses `with sharing` on service class',
        isHidden: false,
        kind: 'mustMatch',
        pattern: '\\bwith\\s+sharing\\s+class\\b',
        flags: 'i',
        expectedDescription: 'Class declaration enforces record-level sharing (`with sharing`).',
        failureHint: 'Add `with sharing` to your class declaration.',
      },
      {
        id: 'pub-2',
        label: 'Collects AccountIds in a `Set<Id>`',
        isHidden: false,
        kind: 'mustMatch',
        pattern: 'Set\\s*<\\s*Id\\s*>',
        flags: 'i',
        expectedDescription: 'Declares a `Set<Id>` to deduplicate parent IDs.',
        failureHint: 'Use a `Set<Id>` to gather parent `AccountId` values.',
      },
      {
        id: 'hid-1',
        label: 'Hidden check #1: Lookup structure & bulk SOQL',
        isHidden: true,
        kind: 'mustMatch',
        pattern: 'Map\\s*<\\s*Id\\s*,\\s*Account\\s*>',
        flags: 'i',
        failureHint: 'Use an O(1) keyed lookup collection for queried Accounts.',
      },
      {
        id: 'hid-2',
        label: 'Hidden check #2: Security enforcement',
        isHidden: true,
        kind: 'mustMatch',
        pattern: '\\bWITH\\s+USER_MODE\\b',
        flags: 'i',
        failureHint: 'Apply modern CRUD/FLS/sharing enforcement on your SOQL query.',
      },
      {
        id: 'hid-3',
        label: 'Hidden check #3: No SOQL inside loop',
        isHidden: true,
        kind: 'mustNotMatch',
        pattern: 'for\\s*\\([^)]*\\)\\s*\\{[^{}]*\\[\\s*SELECT\\b',
        flags: 'is',
        failureHint: 'Move your SOQL query outside of the `for` loop to stay bulk-safe.',
      },
    ],
  },
  {
    slug: 'partial-dml-error-handling',
    title: 'Partial-Success DML with Logging',
    category: 'Apex',
    difficulty: 'INTERMEDIATE',
    tags: ['dml', 'bulkification'],
    summary: 'Perform bulk DML with partial success and inspect `Database.SaveResult` errors.',
    prompt:
      'Write a method using `Database.insert(accounts, false)` (or `Database.update(..., false)`), iterate over `Database.SaveResult`, check `isSuccess()`, and inspect `getErrors()`. Avoid standalone all-or-nothing DML inside a loop.',
    starterCode: `public with sharing class AccountImportService {
    public static void importAccounts(List<Account> accounts) {
        // TODO: Execute partial-success DML and inspect SaveResult errors
    }
}`,
    tests: [
      {
        id: 'pub-1',
        label: 'Uses `Database.insert` or `Database.update` with `false`',
        isHidden: false,
        kind: 'mustMatch',
        pattern: 'Database\\.(insert|update)\\s*\\([^,]+,\\s*false\\s*\\)',
        flags: 'i',
        expectedDescription: 'Uses partial-success DML (`allOrNone = false`).',
        failureHint: 'Call `Database.insert(accounts, false)` or `Database.update(accounts, false)`.',
      },
      {
        id: 'hid-1',
        label: 'Hidden check #1: Handles `Database.SaveResult`',
        isHidden: true,
        kind: 'mustMatch',
        pattern: 'SaveResult',
        flags: 'i',
        failureHint: 'Capture and iterate over the returned `Database.SaveResult[]`.',
      },
      {
        id: 'hid-2',
        label: 'Hidden check #2: Checks success & errors',
        isHidden: true,
        kind: 'mustMatch',
        pattern: 'isSuccess\\s*\\(\\s*\\)[\\s\\S]*getErrors\\s*\\(\\s*\\)|getErrors\\s*\\(\\s*\\)[\\s\\S]*isSuccess\\s*\\(\\s*\\)',
        flags: 'i',
        failureHint: 'Inspect both success status and row-level error details.',
      },
      {
        id: 'hid-3',
        label: 'Hidden check #3: No DML inside loop',
        isHidden: true,
        kind: 'mustNotMatch',
        pattern: 'for\\s*\\([^)]*\\)\\s*\\{[^{}]*\\b(insert|update|delete|upsert)\\b\\s+\\w+\\s*;',
        flags: 'is',
        failureHint: 'Never execute DML statements inside a loop.',
      },
    ],
  },
];

export const ACHIEVEMENT_CATALOG: Record<string, { title: string; description: string }> = {
  first_quiz: {
    title: 'First Quiz Completed',
    description: 'Completed your first server-graded Salesforce quiz.',
  },
  quiz_ace: {
    title: 'Quiz Ace',
    description: 'Scored 100% on a Salesforce quiz.',
  },
  first_challenge: {
    title: 'Challenge Solver',
    description: 'Passed all public and hidden tests on a coding challenge.',
  },
  bulk_master: {
    title: 'Bulkification Master',
    description: 'Passed a bulk-safe Apex coding challenge with zero loop anti-patterns.',
  },
  mock_interview: {
    title: 'Interview Ready',
    description: 'Completed a persisted mock interview session.',
  },
  lesson_finisher: {
    title: 'Academy Scholar',
    description: 'Completed at least one Academy lesson.',
  },
};

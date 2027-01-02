import type { TrackModule } from './types';

export const CORE_APEX_MODULES_1_TO_4: TrackModule[] = [
  {
    slug: 'core-apex-orientation',
    title: '1. Orientation & Setup',
    summary: 'What Apex is, how the multi-tenant runtime executes it, and running your first Apex code.',
    lessons: [
      {
        slug: 'what-is-apex',
        title: 'What is Apex & Why Use It?',
        summary: 'Understand Salesforce’s strongly typed, cloud-executed programming language and the business problems it solves.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: true,
        definition: 'Apex is Salesforce’s strongly typed, object-oriented programming language that runs directly on Salesforce application servers and supports tight integration with SOQL, SOSL, DML, and Flow invocation.',
        simpleConcept: 'Think of Apex as Java built specifically inside the Salesforce database building—you do not install a server or configure database drivers because the language already knows your objects, fields, and security rules.',
        businessUseCase: 'A global SaaS company needs complex tiered subscription discounting, multi-object Order generation inside a Savepoint, and custom inbound REST webhooks that simple formulas cannot express.',
        codeExample: {
          language: 'apex',
          title: 'Hello Apex Service Class',
          source: `public with sharing class WelcomeService {
    public static String buildGreeting(String customerName) {
        if (String.isBlank(customerName)) {
            return 'Welcome to Nabha Tech Academy!';
        }
        return 'Welcome, ' + customerName.trim() + '!';
    }
}`,
        },
        behindTheScenes: 'Apex compiles into bytecode stored in Salesforce metadata and executes on shared multi-tenant JVM runtimes with strict transaction boundaries and automatic garbage collection.',
        limitsAndSecurity: 'Every Apex execution runs inside transaction governor limits (100 SOQL, 150 DML, 10,000 ms CPU synchronously). Apex executes in system mode by default unless you declare `with sharing` and enforce CRUD/FLS explicitly.',
        commonMistakes: [
          'Writing custom Apex for trivial field defaults that are simpler to maintain elsewhere.',
          'Treating Apex as case-sensitive—Apex identifiers and keywords are case-insensitive.',
        ],
        bestPractices: [
          'Declare explicit sharing (`with sharing` or `inherited sharing`) on every new class.',
          'Keep methods small, readable, and designed for bulk record lists from day one.',
        ],
        interviewQuestions: [
          {
            question: 'Is Apex strongly typed and case-sensitive?',
            answer: 'Apex is strongly typed (every variable has a declared type checked at compile time) and case-insensitive for keywords and identifiers.',
          },
          {
            question: 'Where does Apex code execute?',
            answer: 'Apex compiles and executes exclusively on Salesforce’s multi-tenant cloud application servers—never inside the user’s browser.',
          },
        ],
        handsOnExercise: 'Business requirement: Build a `WelcomeService.buildGreeting(String customerName)` method that returns `"Welcome to Nabha Tech Academy!"` for blank or whitespace input and `"Welcome, <trimmed name>!"` otherwise. Verify both blank and non-blank inputs using `Assert.areEqual()`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_intro_what_is_apex.htm'],
      },
      {
        slug: 'how-apex-works',
        title: 'How Apex Works (Platform Basics)',
        summary: 'Trace compilation, runtime execution, transaction atomicity, and governor-limit enforcement inside Salesforce.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: true,
        definition: 'Every Apex invocation runs inside an isolated database transaction: Salesforce compiles source code to bytecode, executes requests on shared app servers, tracks cumulative resource counters, and either commits all DML changes atomically or rolls everything back on an uncaught exception.',
        simpleConcept: 'Think of an Apex transaction like a bank transfer slip. Either both the debit and credit complete together, or the entire slip is torn up so your money is never stuck halfway.',
        businessUseCase: 'When a sales rep closes an Opportunity and code creates both a Contract and an Order, an uncaught error while inserting the Order rolls back the Contract automatically so no orphan records remain.',
        behindTheScenes: 'Salesforce enforces metadata compilation dependencies at save time—blocking you from deleting a custom field still referenced by active Apex classes.',
        limitsAndSecurity: 'Governor limits reset on every new transaction (for example, each Batch `execute()` chunk or Queueable run), protecting pod-wide CPU and database capacity.',
        commonMistakes: [
          'Assuming static variables survive between two separate user requests.',
          'Forgetting that triggers, Flows, and managed packages in one save share the same transaction.',
        ],
        bestPractices: [
          'Design services around clear atomic transaction boundaries.',
          'Use `System.Limits` helpers during diagnostics to track resource headroom.',
        ],
        interviewQuestions: [
          {
            question: 'What happens to database changes if an uncaught exception occurs at line 40 of an Apex transaction?',
            answer: 'Salesforce rolls back every database DML operation executed earlier in that same transaction so data remains consistent.',
          },
          {
            question: 'Do static variables persist across separate HTTP requests in Salesforce?',
            answer: 'No—Apex static variables are scoped strictly to a single execution transaction and reset on every new request.',
          },
        ],
        handsOnExercise: 'Business requirement: An integration inserts an `Account` followed by a `Contact`, and the `Contact` insert throws a required-field `DmlException`. Document the exact final row count in both objects and explain how `Database.insert(list, false)` would change that outcome.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_intro_how_apex_works.htm'],
      },
      {
        slug: 'developer-tools-first-code',
        title: 'Developer Tools & First Code',
        summary: 'Set up VS Code with Salesforce Extensions, Salesforce CLI (`sf`), and run your first Anonymous Apex snippet cleanly.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Salesforce developers write, test, and deploy Apex using VS Code with the Salesforce Extension Pack, the Salesforce CLI (`sf`), Developer Console, or Nabha Tech’s connected Apex Playground.',
        simpleConcept: 'VS Code is your workshop, `sf` CLI is the delivery truck moving code between your laptop and your org, and Developer Console (or our Playground) is your quick notepad for testing snippets.',
        businessUseCase: 'A new developer clones the team repository, authenticates a Developer Org via `sf org login web`, deploys a helper class, and verifies output via `sf apex run` in under five minutes.',
        codeExample: {
          language: 'bash',
          title: 'Quick Salesforce CLI Commands',
          source: `# Authenticate Developer Edition org
sf org login web --alias my-dev

# Deploy local Apex class
sf project deploy start --source-dir force-app --target-org my-dev

# Run a single Apex test class
sf apex run test --tests WelcomeServiceTest --target-org my-dev --result-format human`,
        },
        behindTheScenes: 'VS Code talks to Salesforce through the Tooling API and Metadata API under the hood, providing autocompletion, debug log inspection, and Apex test runners.',
        limitsAndSecurity: 'Never commit `.sfdx/`, `.sf/`, or personal auth URLs to Git. Keep developer tokens inside your local encrypted CLI keychain.',
        commonMistakes: [
          'Using legacy `sfdx force:*` syntax in new scripts instead of unified `sf` commands.',
          'Running experiments inside Production instead of a Developer Edition org or Sandbox.',
        ],
        bestPractices: [
          'Always pass `--target-org` explicitly in scripts so commands never hit the wrong org.',
          'Use Anonymous Apex strictly for inspection or one-off diagnostics—commit reusable logic to classes.',
        ],
        interviewQuestions: [
          {
            question: 'What is the modern replacement command for `sfdx force:source:deploy`?',
            answer: '`sf project deploy start` using the unified Salesforce CLI (`sf`).',
          },
          {
            question: 'Why should you avoid saving business logic exclusively in Anonymous Apex scripts?',
            answer: 'Anonymous Apex is not stored in version control, cannot be unit tested, and cannot be promoted reliably across environments.',
          },
        ],
        handsOnExercise: 'Business requirement: Authenticate a free Developer Edition org (or connect via `/integrations/salesforce`), run `System.debug(\'Org ready: \' + UserInfo.getOrganizationId());` in Anonymous Apex, and confirm the debug execution compiles and succeeds with zero errors.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_intro.htm'],
      },
    ],
  },
  {
    slug: 'core-apex-fundamentals',
    title: '2. Core Programming Fundamentals',
    summary: 'Variables, data types, operators, conditionals, and loop patterns used in every Apex class.',
    lessons: [
      {
        slug: 'apex-variables-data-types',
        title: 'Variables & Data Types',
        summary: 'Choose accurately among String, Integer, Long, Decimal, Double, Boolean, Date, Datetime, Time, Blob, and Id.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Variables store named values with a fixed compile-time type. Apex primitive types include `String`, `Integer`, `Long`, `Double`, `Decimal`, `Boolean`, `Date`, `Datetime`, `Time`, `Blob`, and `Id`.',
        simpleConcept: 'Think of data types as labeled storage boxes: you put prices in a precision `Decimal` box, yes/no flags in a `Boolean` box, and Salesforce record identifiers in an `Id` box so the compiler catches wrong items before runtime.',
        businessUseCase: 'A quoting service uses `Decimal` for currency totals (never `Double`), `Date` for contract expiration, `Datetime` for UTC SLA deadlines, and `Id` for Account foreign keys.',
        codeExample: {
          language: 'apex',
          title: 'Declaring Core Apex Primitive Types',
          source: `String accountName = 'Acme Logistics';
Integer seatCount = 25;
Decimal unitPrice = 49.99;
Decimal total = (unitPrice * seatCount).setScale(2, RoundingMode.HALF_UP);
Boolean isActive = true;
Date renewalDate = Date.today().addYears(1);
System.debug('Total: ' + total + ', Renewal: ' + renewalDate);`,
        },
        behindTheScenes: 'All uninitialized variables in Apex default to `null` (unlike Java primitives such as `int` defaulting to `0`), so checking nulls prevents `NullPointerException` bugs.',
        limitsAndSecurity: 'Binary floating-point `Double` introduces rounding errors on base-10 money (`0.1 + 0.2`). Always use `Decimal` for currency and financial totals.',
        commonMistakes: [
          'Using `Double` for invoice totals instead of `Decimal`.',
          'Forgetting that an uninitialized `Integer` or `Boolean` starts as `null`, not `0` or `false`.',
        ],
        bestPractices: [
          'Use `final` constants for magic numbers and fixed business thresholds.',
          'Validate `Id` values safely with `instanceof Id` or typed parameters.',
        ],
        interviewQuestions: [
          {
            question: 'Why must financial calculations in Apex use `Decimal` rather than `Double`?',
            answer: '`Decimal` performs exact base-10 arithmetic with explicit `setScale()` rounding modes, avoiding IEEE-754 binary rounding drift common in `Double`.',
          },
          {
            question: 'What is the default value of an uninitialized `Integer` in Apex?',
            answer: '`null`—all Apex variables, including primitives, are nullable and default to `null` until assigned.',
          },
        ],
        handsOnExercise: 'Business requirement: Compute an annual software quote total from `seatCount = 12`, `monthlyPrice = 19.99`, and `discountPercent = 0.15` rounded to 2 decimal places using `RoundingMode.HALF_UP`. Verify the final `Decimal` total equals `2446.78`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_primitives.htm'],
      },
      {
        slug: 'apex-operators-expressions',
        title: 'Operators & Expressions',
        summary: 'Use arithmetic, comparison, logical, ternary, safe navigation (`?.`), and null-coalescing (`??`) operators safely.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Operators combine and compare values inside expressions—including arithmetic (`+`, `-`, `*`, `/`), equality (`==`, `===`, `!=`), logical (`&&`, `||`, `!`), ternary (`cond ? a : b`), safe navigation (`?.`), and null-coalescing (`??`).',
        simpleConcept: 'The safe navigation operator `?.` acts like a guardrail on a chain of dots: if any link is empty (`null`), Apex stops gracefully instead of crashing with a `NullPointerException`.',
        businessUseCase: 'Reading an optional parent Account’s Industry cleanly uses `String ind = contact?.Account?.Industry ?? \'Unknown\';` in one readable line.',
        codeExample: {
          language: 'apex',
          title: 'Safe Navigation & Null Coalescing',
          source: `Contact c = new Contact(LastName = 'Patel');
String industry = c?.Account?.Industry ?? 'Unspecified';
Boolean isEnterprise = (industry == 'Financial Services' || industry == 'Technology');
String label = isEnterprise ? 'Priority' : 'Standard';
System.debug(industry + ' -> ' + label);`,
        },
        behindTheScenes: 'In Apex, `==` performs value equality and is case-insensitive for `String` and 15-vs-18-character `Id` comparisons. `===` checks exact memory reference identity.',
        limitsAndSecurity: 'Short-circuit evaluation (`&&`, `||`) stops evaluating the right operand when the left decides the outcome—always place null checks on the left side (`s != null && s.length() > 0`).',
        commonMistakes: [
          'Assuming `==` is case-sensitive on Strings (use `.equals()` for case-sensitive token comparisons).',
          'Checking `s.length() > 0 && s != null` in reversed order, triggering a null crash.',
        ],
        bestPractices: [
          'Prefer `String.isBlank()` over manual `s == null || s.trim() == \'\'` checks.',
          'Use `?.` and `??` to keep defensive null handling clean and concise.',
        ],
        interviewQuestions: [
          {
            question: 'What is the difference between `==` and `===` in Apex?',
            answer: '`==` compares values (case-insensitively for Strings), whereas `===` compares whether two object references point to the exact same instance in memory.',
          },
          {
            question: 'How does the null-coalescing operator (`??`) behave?',
            answer: 'It returns the left operand if it is non-null; otherwise it evaluates and returns the fallback right operand.',
          },
        ],
        handsOnExercise: 'Business requirement: Given a `Contact` whose `Account` lookup may be null, write a single expression using `?.` and `??` that returns `Account.Name` or `"Unassigned Account"`, then compute `"VIP"` if `annualRevenue >= 1000000` else `"Standard"`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_expressions_operators.htm'],
      },
      {
        slug: 'apex-conditional-statements',
        title: 'Conditional Statements (Decision Making)',
        summary: 'Branch cleanly with `if`, `else if`, `else`, and modern `switch on` statements for enums, strings, and sObjects.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Conditional statements execute distinct code paths based on boolean expressions (`if / else if / else`) or discrete value/type matching (`switch on`).',
        simpleConcept: 'Conditionals act like railway track switches. Guard clauses handle invalid inputs right at the top so the main business logic stays flat, calm, and easy to read.',
        businessUseCase: 'A support routing service inspects `Case.Priority` with `switch on` to assign response SLA hours (`High` → 2h, `Medium` → 8h, `else` → 24h) cleanly without deeply nested `if` ladders.',
        codeExample: {
          language: 'apex',
          title: 'Clean Switch-On Dispatch',
          source: `public static Integer getSlaHours(String priority) {
    if (String.isBlank(priority)) {
        return 24;
    }
    switch on priority.toLowerCase() {
        when 'critical', 'high' {
            return 2;
        }
        when 'medium' {
            return 8;
        }
        when else {
            return 24;
        }
    }
}`,
        },
        behindTheScenes: 'Apex `switch on` supports `Integer`, `Long`, `String`, `Enum`, `Id`, and `SObject` types directly—evaluating matching `when` branches without fall-through bugs.',
        limitsAndSecurity: 'Always handle unexpected `null` inputs before calling `switch on` because matching `null` requires an explicit `when null` branch or early guard.',
        commonMistakes: [
          'Deeply nested 5-level `if` statements that obscure business logic.',
          'Forgetting `when else` when matching external picklist values.',
        ],
        bestPractices: [
          'Use early returns (guard clauses) to handle blank/invalid inputs first.',
          'Prefer `switch on` with Enums or normalized strings for readable multi-branch dispatch.',
        ],
        interviewQuestions: [
          {
            question: 'Does Apex `switch on` require `break` statements to stop fall-through?',
            answer: 'No—Apex `switch` blocks exit automatically after the matching `when` block finishes.',
          },
          {
            question: 'Which special types does Apex `switch on` support directly?',
            answer: 'Beyond `Integer`, `Long`, and `String`, it supports `Enum`, `Id`, and polymorphic `SObject` types.',
          },
        ],
        handsOnExercise: 'Business requirement: Write a method `resolveDiscountRate(String tier)` returning `0.20` for `"Platinum"`, `0.10` for `"Gold"`, `0.05` for `"Silver"`, and `0.00` for any blank or unrecognized tier. Test all four branches with `Assert.areEqual()`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_switch.htm'],
      },
      {
        slug: 'apex-loops',
        title: 'Loops (Repetition)',
        summary: 'Iterate collections cleanly with traditional `for`, enhanced `for-each`, `while`, `do-while`, and SOQL `for` loops.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Loops repeat a block of statements over a counter or collection—using traditional `for`, enhanced `for (Item x : items)`, `while`, `do-while`, or heap-efficient SOQL `for` loops.',
        simpleConcept: 'An enhanced `for-each` loop lets you walk cleanly through every record in a box one by one without risking off-by-one index mistakes. Inside Salesforce, the golden rule is simple: never put database queries or saves inside the loop.',
        businessUseCase: 'A bulk trigger handler loops through `Trigger.new` once to collect unique `AccountId` values, runs one SOQL query outside the loop, and then loops once more to assign derived fields in memory.',
        codeExample: {
          language: 'apex',
          title: 'Enhanced For-Each + Safe Filtering',
          source: `public static List<Account> filterActive(List<Account> accounts) {
    List<Account> active = new List<Account>();
    for (Account acct : accounts) {
        if (acct.Active__c == 'Yes') {
            active.add(acct);
        }
    }
    return active;
}`,
        },
        behindTheScenes: 'SOQL `for` loops (`for (List<Account> chunk : [SELECT ...])`) stream records in internal 200-row chunks, allowing you to process up to 50,000 rows without exceeding the 6 MB synchronous heap limit.',
        limitsAndSecurity: 'Nested loops comparing two 1,000-row lists execute 1,000,000 iterations and risk CPU timeouts. Always index one side into a `Map` for O(1) lookups.',
        commonMistakes: [
          'Placing SOQL queries or DML statements inside a `for` loop.',
          'Mutating (adding/removing elements from) a `List` directly while iterating over it.',
        ],
        bestPractices: [
          'Use enhanced `for-each` loops by default for clarity and safety.',
          'Use SOQL `for` loops when reading tens of thousands of rows to keep heap usage low.',
        ],
        interviewQuestions: [
          {
            question: 'How does a SOQL `for` loop protect heap size limits?',
            answer: 'It fetches query results in internal 200-row batches so only one batch stays in memory at a time rather than loading all 50,000 rows into heap simultaneously.',
          },
          {
            question: 'How do you eliminate an expensive nested loop in Apex?',
            answer: 'Load the inner collection into a `Map<Id, SObject>` first, then perform O(1) lookups inside a single outer loop.',
          },
        ],
        handsOnExercise: 'Business requirement: Given a `List<Opportunity>` of 200 deals, write a single-pass loop that computes the total `Amount` of deals where `StageName == "Closed Won"` and `Amount != null`, ignoring all other stages and null amounts. Assert the exact summed `Decimal`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_loops.htm'],
      },
    ],
  },
  {
    slug: 'core-apex-oop',
    title: '3. Object-Oriented Programming (OOP)',
    summary: 'Classes, objects, encapsulation, sObjects, collections, and Enums.',
    lessons: [
      {
        slug: 'classes-objects-methods',
        title: 'Classes, Objects & Methods',
        summary: 'Design cohesive Apex classes with constructors, instance fields, static helper methods, and clean return types.',
        level: 'BEGINNER',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'A class is a blueprint defining data (fields) and behavior (methods). An object is a runtime instance created with `new`. Instance methods act on a specific object’s state; `static` methods belong to the class itself and are called without instantiation.',
        simpleConcept: 'Think of a class as an architectural blueprint for a house and objects as the actual houses built from it. Constructors initialize each new house when it is built.',
        businessUseCase: 'A `DiscountCalculator` class stores a customer tier inside instance state initialized by its constructor and exposes a reusable `applyDiscount(Decimal price)` method.',
        codeExample: {
          language: 'apex',
          title: 'Cohesive Class With Constructor & Methods',
          source: `public with sharing class DiscountCalculator {
    private final Decimal rate;

    public DiscountCalculator(Decimal rate) {
        this.rate = (rate == null || rate < 0) ? 0 : rate;
    }

    public Decimal applyDiscount(Decimal amount) {
        if (amount == null || amount <= 0) {
            return 0;
        }
        return (amount * (1 - this.rate)).setScale(2, RoundingMode.HALF_UP);
    }
}`,
        },
        behindTheScenes: 'Apex classes compile cleanly alongside their metadata `-meta.xml` file pinning the API version. Constructors never declare a return type.',
        limitsAndSecurity: 'Always declare a sharing modifier (`with sharing`, `without sharing`, or `inherited sharing`) on top-level classes so record-access behavior is never accidental.',
        commonMistakes: [
          'Dumping every unrelated helper into a single 1,500-line `Utils` class.',
          'Making stateful mutable fields `static` accidentally.',
        ],
        bestPractices: [
          'Give every class one clear responsibility (Service, Selector, Domain, DTO).',
          'Validate constructor and method inputs early with clear errors.',
        ],
        interviewQuestions: [
          {
            question: 'When should a method be `static` vs. an instance method in Apex?',
            answer: 'Use `static` for stateless helpers or service entry points (no object state required). Use instance methods when behavior depends on per-object field state initialized via constructor.',
          },
          {
            question: 'Can an Apex class define multiple constructors?',
            answer: 'Yes—constructor overloading is supported as long as each constructor has a distinct parameter list.',
          },
        ],
        handsOnExercise: 'Business requirement: Create a `ShippingEstimator` class initialized with a `Decimal ratePerKg` via constructor, exposing `calculateCost(Decimal weightKg)` returning `(weightKg * ratePerKg)` rounded to 2 decimals and throwing `IllegalArgumentException` for negative weights. Verify with one valid and one negative test.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_defining.htm'],
      },
      {
        slug: 'access-modifiers-encapsulation',
        title: 'Access Modifiers & Encapsulation',
        summary: 'Protect internal invariants using `private`, `protected`, `public`, `global`, and Apex properties.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Access modifiers control code visibility: `private` (declaring class only), `protected` (class + subclasses), `public` (anywhere inside your org/namespace), and `global` (across namespaces and managed packages). Encapsulation hides internal fields behind validated methods or properties.',
        simpleConcept: 'Encapsulation works like a car dashboard: drivers press clean pedals and buttons (`public` methods) without reaching directly under the hood to fiddle with fuel injectors (`private` fields).',
        businessUseCase: 'A `WalletBalance` class keeps `balance` private so callers must use `withdraw(amount)`, preventing negative balances or bypassed audit rules.',
        codeExample: {
          language: 'apex',
          title: 'Encapsulated State With Read-Only Getter',
          source: `public with sharing class BudgetAccount {
    public Decimal remaining { get; private set; }

    public BudgetAccount(Decimal initialBudget) {
        this.remaining = initialBudget < 0 ? 0 : initialBudget;
    }

    public Boolean spend(Decimal amount) {
        if (amount == null || amount <= 0 || amount > this.remaining) {
            return false;
        }
        this.remaining -= amount;
        return true;
    }
}`,
        },
        behindTheScenes: 'Properties with `{ get; private set; }` let external callers read values cleanly while forcing every mutation through validated class methods.',
        limitsAndSecurity: 'Reserve `global` strictly for required entry points (like `@RestResource` or managed package APIs), because `global` signatures cannot be removed or changed easily later.',
        commonMistakes: [
          'Marking every class and method `global` when `public` suffices.',
          'Exposing raw mutable collections publicly so callers bypass validation.',
        ],
        bestPractices: [
          'Default to `private` for fields and helpers; widen visibility only when genuinely needed.',
          'Use `@TestVisible` sparingly when a private helper needs direct test coverage.',
        ],
        interviewQuestions: [
          {
            question: 'What is the difference between `public` and `global` in Apex?',
            answer: '`public` exposes code within the same namespace/org; `global` exposes it externally across namespaces (required for `@RestResource` classes and managed package APIs).',
          },
          {
            question: 'What does `{ get; private set; }` enforce on an Apex property?',
            answer: 'Any caller can read the property value, but only methods inside the declaring class can modify it.',
          },
        ],
        handsOnExercise: 'Business requirement: Build a `BudgetAccount` class starting with `$500`. Verify that spending `$200` returns `true` and leaves `remaining == 300`, while attempting to spend `$400` returns `false` and leaves `remaining == 300`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_access_modifiers.htm'],
      },
      {
        slug: 'sobjects-in-code',
        title: 'sObjects (Salesforce Objects in Code)',
        summary: 'Instantiate, read, write, clone, and dynamically inspect concrete and generic `sObject` records in Apex.',
        level: 'BEGINNER',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'An `sObject` is the Apex representation of any Salesforce record—either concrete (`Account`, `Contact`, `Invoice__c`) or generic (`SObject`), supporting dynamic field access via `get()` and `put()`.',
        simpleConcept: 'A concrete `Account` is a labeled folder whose tabs are checked at compile time. A generic `SObject` is a universal folder letting a single reusable helper read or update fields across any object type.',
        businessUseCase: 'A shared audit helper accepts `List<SObject>` and reads `rec.get(\'Name\')` dynamically so one utility works across Accounts, Cases, and custom objects.',
        codeExample: {
          language: 'apex',
          title: 'Concrete vs Generic sObject Access',
          source: `Account acct = new Account(Name = 'Nabha Corp', Industry = 'Technology');
SObject genericRecord = acct;
String nameValue = (String) genericRecord.get('Name');
genericRecord.put('Phone', '+1-555-0100');
System.debug(nameValue + ' -> ' + acct.Phone);`,
        },
        behindTheScenes: 'Reading a field on a queried sObject that was **not** included in the SOQL `SELECT` list throws `System.SObjectException: SObject row was retrieved via SOQL without querying the requested field`.',
        limitsAndSecurity: 'Use `rec.isSet(\'Field__c\')` before reading optional queried fields in generic helpers to avoid unqueried-field runtime crashes.',
        commonMistakes: [
          'Forgetting to add a field to the SOQL `SELECT` clause before reading it on the returned sObject.',
          'Overusing generic `SObject` when concrete types give safer compile-time checking.',
        ],
        bestPractices: [
          'Prefer concrete sObject types for domain code and generic `SObject` only inside reusable frameworks.',
          'Use `sObj.getSObjectType()` to identify runtime types cleanly.',
        ],
        interviewQuestions: [
          {
            question: 'What exception is thrown if you access a field that was not queried in SOQL?',
            answer: '`System.SObjectException: SObject row was retrieved via SOQL without querying the requested field`.',
          },
          {
            question: 'When should you use generic `SObject` instead of a concrete object type?',
            answer: 'When building reusable cross-object utilities such as trigger base handlers, field-history loggers, or dynamic lookup controllers.',
          },
        ],
        handsOnExercise: 'Business requirement: Write a reusable helper `copyFieldIfBlank(List<SObject> records, String fieldName, Object defaultValue)` using `get()` and `put()`. Verify it populates blank `Description` values on `Account` records without overwriting existing descriptions.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_SObjects.htm'],
      },
      {
        slug: 'apex-collections-list-set-map',
        title: 'Collections (List, Set, Map)',
        summary: 'Master `List`, `Set`, and `Map` methods and O(1) lookup patterns essential for bulk-safe Apex.',
        level: 'BEGINNER',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Apex provides three core collections: `List<T>` (ordered, allows duplicates, indexed), `Set<T>` (unordered, unique elements only), and `Map<K, V>` (unique keys mapped to values for O(1) lookup).',
        simpleConcept: 'A `List` is a numbered shopping list where duplicates are allowed. A `Set` is a guest list where each name appears once. A `Map` is a coat-check desk matching a unique ticket ID straight to the coat without searching every rack.',
        businessUseCase: 'Before querying Accounts for 200 Contacts, collect `AccountId` values in a `Set<Id>`, execute one SOQL query directly into a `Map<Id, Account>`, and look up each parent in O(1) inside the loop.',
        codeExample: {
          language: 'apex',
          title: 'Bulk Lookup Pattern Using Set & Map',
          source: `Set<Id> accountIds = new Set<Id>();
for (Contact c : contacts) {
    if (c.AccountId != null) {
        accountIds.add(c.AccountId);
    }
}
Map<Id, Account> accountById = new Map<Id, Account>([
    SELECT Id, Name, Industry FROM Account WHERE Id IN :accountIds
]);
for (Contact c : contacts) {
    Account parent = accountById.get(c.AccountId);
    if (parent != null) {
        System.debug(c.LastName + ' -> ' + parent.Industry);
    }
}`,
        },
        behindTheScenes: 'Passing a SOQL query directly into `new Map<Id, Account>([...])` indexes rows by `Id` internally without requiring an extra loop.',
        limitsAndSecurity: 'Store large collections carefully to stay inside the 6 MB synchronous / 12 MB asynchronous heap limit. Use `Map.containsKey()` before dereferencing optional nested maps.',
        commonMistakes: [
          'Using a `List.contains()` scan inside a loop instead of a `Set` or `Map`.',
          'Forgetting to guard against `null` IDs inside `Set<Id>` before querying.',
        ],
        bestPractices: [
          'Collect IDs with `Set<Id>` and relate parent/child rows with `Map<Id, SObject>`.',
          'Use `isEmpty()` checks to skip unnecessary SOQL or DML calls completely.',
        ],
        interviewQuestions: [
          {
            question: 'Compare `List`, `Set`, and `Map` in Apex.',
            answer: '`List` is ordered and permits duplicates; `Set` is unordered and enforces unique elements; `Map<K, V>` stores unique keys mapped to values for O(1) lookups.',
          },
          {
            question: 'How can you initialize a `Map<Id, Account>` directly from a SOQL query?',
            answer: 'Pass the SOQL query list directly to the constructor: `Map<Id, Account> m = new Map<Id, Account>([SELECT Id, Name FROM Account]);`.',
          },
        ],
        handsOnExercise: 'Business requirement: Given a `List<Case>`, group Cases into a `Map<Id, List<Case>>` keyed by `AccountId` (ignoring Cases with null `AccountId`). Verify an Account with 2 Cases maps to a list of size 2.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_collections.htm'],
      },
      {
        slug: 'apex-enums',
        title: 'Enums',
        summary: 'Replace fragile magic strings with strongly typed `Enum` values across state machines, status switches, and services.',
        level: 'BEGINNER',
        estimatedMinutes: 10,
        isPublicSample: false,
        definition: 'An `Enum` is an abstract data type restricting a variable to a fixed, compile-time-checked set of named constants.',
        simpleConcept: 'Instead of passing misspelled text like `"aprovved"` around your codebase, an `Enum` gives you a fixed dropdown of valid choices checked automatically by the compiler.',
        businessUseCase: 'An integration retry service defines `public enum SyncState { PENDING, SYNCED, RETRYING, DEAD_LETTER }` so impossible status typos can never compile.',
        codeExample: {
          language: 'apex',
          title: 'Strongly Typed SyncState Enum',
          source: `public enum SyncState {
    PENDING,
    SYNCED,
    RETRYING,
    DEAD_LETTER
}

public static Boolean isTerminal(SyncState state) {
    return state == SyncState.SYNCED || state == SyncState.DEAD_LETTER;
}`,
        },
        behindTheScenes: 'Enums expose built-in methods including `.name()`, `.ordinal()`, and `.values()` so you can iterate or log readable names cleanly.',
        limitsAndSecurity: 'When converting external picklist or JSON strings to an Enum, match defensively instead of assuming the string is always valid.',
        commonMistakes: [
          'Comparing raw untyped strings across 10 classes when a fixed set of modes exists.',
          'Persisting `.ordinal()` numbers to the database (reordering enum values corrupts stored numbers).',
        ],
        bestPractices: [
          'Store `.name()` strings—never `.ordinal()` integers—when persisting Enum states.',
          'Combine Enums with `switch on` for readable state transitions.',
        ],
        interviewQuestions: [
          {
            question: 'Why should you avoid storing `enum.ordinal()` integers in database fields?',
            answer: 'Inserting or reordering an Enum value shifts ordinal indexes silently, corrupting previously stored records. Persist `.name()` string labels instead.',
          },
          {
            question: 'What built-in method returns all values declared in an Apex `Enum`?',
            answer: '`EnumType.values()` returns a `List` containing every constant in declaration order.',
          },
        ],
        handsOnExercise: 'Business requirement: Create an `OrderStatus` Enum (`DRAFT`, `SUBMITTED`, `SHIPPED`, `CANCELLED`) and a method `canCancel(OrderStatus status)` returning `true` only for `DRAFT` and `SUBMITTED`. Verify all four states with `Assert`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_enums.htm'],
      },
    ],
  },
  {
    slug: 'core-apex-database-errors',
    title: '4. Database Operations & Error Handling',
    summary: 'SOQL, relationship queries, SOSL, DML, exceptions, Savepoints, bulkification, and governor limits.',
    lessons: [
      {
        slug: 'soql-fundamentals',
        title: 'SOQL (Salesforce Object Query Language)',
        summary: 'Query structured CRM records safely with `SELECT`, `WHERE`, bind variables, `ORDER BY`, `LIMIT`, and aggregates.',
        level: 'BEGINNER',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'SOQL (Salesforce Object Query Language) retrieves structured records and aggregate metrics from a single Salesforce object (and related objects) using SQL-like syntax with bind variables (`:var`) and optional `WITH USER_MODE` security enforcement.',
        simpleConcept: 'SOQL is how you ask Salesforce’s filing cabinet for exact rows: which columns you want, which conditions must match, and how many rows to bring back.',
        businessUseCase: 'A dashboard service counts open high-priority Cases per Account using `GROUP BY AccountId` with indexed `IsClosed = false` filters.',
        codeExample: {
          language: 'apex',
          title: 'Safe Selective SOQL With Bind Variable',
          source: `public with sharing class AccountSelector {
    public static List<Account> findByIndustry(String industry) {
        return [
            SELECT Id, Name, Industry, AnnualRevenue
            FROM Account
            WHERE Industry = :industry
            WITH USER_MODE
            ORDER BY Name ASC
            LIMIT 50
        ];
    }
}`,
        },
        behindTheScenes: 'Salesforce compiles static SOQL inside square brackets `[...]` at save time—catching misspelled object or field API names immediately before runtime.',
        limitsAndSecurity: 'Synchronous transactions allow **100 SOQL queries** returning up to **50,000 total rows**. Always use bind variables (`:var`) and `WITH USER_MODE` to prevent SOQL injection and protect FLS/sharing.',
        commonMistakes: [
          'Running SOQL inside a `for` loop.',
          'Selecting dozens of unneeded fields on large lists, wasting heap memory.',
        ],
        bestPractices: [
          'Filter on indexed fields (`Id`, `AccountId`, `OwnerId`, `CreatedDate`, External IDs).',
          'Query only the exact fields your logic reads.',
        ],
        interviewQuestions: [
          {
            question: 'How many total rows can SOQL queries return in a single Apex transaction?',
            answer: 'Up to **50,000 rows** across all SOQL queries combined in that transaction (aggregate rows scanned also count toward this ceiling).',
          },
          {
            question: 'What advantage does static inline SOQL have over dynamic `Database.query()`?',
            answer: 'Static SOQL is validated at compile time for valid object/field names and prevents accidental dynamic string concatenation vulnerabilities.',
          },
        ],
        handsOnExercise: 'Business requirement: Write a `findRecentOpenCases(Set<Id> accountIds)` query returning `Id`, `CaseNumber`, `Priority`, and `Subject` for open Cases belonging to `accountIds` created in the last 30 days using `WITH USER_MODE`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql.htm'],
      },
      {
        slug: 'soql-relationship-queries',
        title: 'Relationship Queries (Child-to-Parent & Parent-to-Child)',
        summary: 'Fetch parent attributes via dot notation and nested child collections via subqueries in a single SOQL call.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'Relationship queries traverse Lookup and Master-Detail links inside one SOQL query: **child-to-parent** walks upward using dot notation (`Contact.Account.Name`), while **parent-to-child** uses a subquery on the plural child relationship name (`(SELECT LastName FROM Contacts)`).',
        simpleConcept: 'Instead of walking to the filing cabinet once for the Account and again for its Contacts, relationship queries let you pull the folder and its attached sheets in one trip.',
        businessUseCase: 'A renewal summary fetches each Account alongside its active Contacts and open Opportunities in a single query instead of three separate queries.',
        codeExample: {
          language: 'apex',
          title: 'Child-to-Parent & Parent-to-Child Queries',
          source: `// Child-to-parent (up to 5 levels)
List<Contact> cons = [
    SELECT Id, LastName, Account.Name, Account.Industry
    FROM Contact
    WHERE AccountId != null
    WITH USER_MODE
    LIMIT 20
];

// Parent-to-child subquery (use __r for custom relationships)
List<Account> accts = [
    SELECT Id, Name, (SELECT Id, CaseNumber, Status FROM Cases WHERE IsClosed = false)
    FROM Account
    WITH USER_MODE
    LIMIT 20
];`,
        },
        behindTheScenes: 'Custom child relationships require the `__r` suffix (e.g., `Invoices__r`), not `__c`. Large child subqueries should be iterated with an inner `for` loop to avoid `QueryException` on >200 children.',
        limitsAndSecurity: 'A single SOQL query supports traversing up to 5 levels upward in child-to-parent dot notation and querying related child collections cleanly in one round-trip.',
        commonMistakes: [
          'Using `__c` instead of `__r` inside a custom parent-to-child subquery.',
          'Accessing `acct.Cases.size()` directly when a child subquery returns >200 rows (iterate safely instead).',
        ],
        bestPractices: [
          'Verify exact Child Relationship Names in Object Manager before writing subqueries.',
          'Combine parent/child traversal carefully to stay under the 50,000-row limit.',
        ],
        interviewQuestions: [
          {
            question: 'How do you identify the correct relationship name for a custom parent-to-child subquery?',
            answer: 'Open the child object’s Lookup/Master-Detail field in Object Manager and copy the **Child Relationship Name**, appending `__r` in SOQL.',
          },
          {
            question: 'How many levels up can a child-to-parent dot-notation SOQL query traverse?',
            answer: 'Up to **5 levels** upward from the base queried object.',
          },
        ],
        handsOnExercise: 'Business requirement: In one SOQL query, return `Account.Name` plus all open `Cases` (`CaseNumber`, `Priority`) for up to 10 Accounts, and iterate each Account’s child Cases safely to print the count of open cases per Account.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql_relationships.htm'],
      },
      {
        slug: 'sosl-fundamentals',
        title: 'SOSL (Salesforce Object Search Language)',
        summary: 'Search unstructured text across multiple Salesforce objects simultaneously using the platform search index.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 15,
        isPublicSample: false,
        definition: 'SOSL (Salesforce Object Search Language) performs full-text tokenized searches across multiple standard and custom objects in a single query, returning `List<List<SObject>>` ordered by object list.',
        simpleConcept: 'SOQL is like looking up a specific row in one Excel tab. SOSL is like pressing `Cmd+F` across the entire workbook at once to find a keyword in Accounts, Contacts, and Leads together.',
        businessUseCase: 'A custom support lookup bar lets agents type `"acme"` once and instantly display matching Accounts, Contacts, and Cases in one round-trip.',
        codeExample: {
          language: 'apex',
          title: 'Multi-Object Search With SOSL',
          source: `public with sharing class GlobalSearchService {
    public static List<List<SObject>> searchCustomer(String keyword) {
        if (String.isBlank(keyword) || keyword.trim().length() < 2) {
            return new List<List<SObject>>();
        }
        String term = keyword.trim();
        return [
            FIND :term IN NAME FIELDS
            RETURNING
                Account(Id, Name LIMIT 10),
                Contact(Id, FirstName, LastName, Email LIMIT 10)
        ];
    }
}`,
        },
        behindTheScenes: 'SOSL queries Salesforce’s inverted search index—making multi-field text search much faster than unindexed SOQL `LIKE \'%term%\'` scans on large tables.',
        limitsAndSecurity: 'A synchronous transaction allows up to **20 SOSL queries**, returning up to **2,000 total records** across all returned objects. Unit tests require `Test.setFixedSearchResults()` to return mock SOSL matches.',
        commonMistakes: [
          'Forgetting `Test.setFixedSearchResults(ids)` in Apex tests, causing SOSL to return empty lists.',
          'Using SOSL when exact structured filtering (`WHERE Status = \'Open\'`) is needed on one object.',
        ],
        bestPractices: [
          'Require at least 2 characters before invoking SOSL.',
          'Restrict search scope (`IN NAME FIELDS` or `IN EMAIL FIELDS`) when possible for speed and relevance.',
        ],
        interviewQuestions: [
          {
            question: 'What is the return type of a SOSL query in Apex?',
            answer: '`List<List<SObject>>`, where each inner list corresponds in order to the objects declared in the `RETURNING` clause.',
          },
          {
            question: 'Why do SOSL unit tests return zero rows unless you add a special test call?',
            answer: 'Test records are not indexed in the platform search index automatically; call `Test.setFixedSearchResults(new List<Id>{...})` to define deterministic test results.',
          },
        ],
        handsOnExercise: 'Business requirement: Build a `searchAccountsAndLeads(String term)` SOSL helper returning up to 5 matching Accounts and 5 Leads by Name, plus an `@IsTest` test using `Test.setFixedSearchResults()` verifying the Account match returns cleanly.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_sosl.htm'],
      },
      {
        slug: 'dml-operations-database-methods',
        title: 'DML Operations (insert, update, upsert, delete, undelete, Database.* methods)',
        summary: 'Persist records safely with standalone DML vs. partial-success `Database.*` methods and `AccessLevel.USER_MODE`.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'DML (Data Manipulation Language) creates, modifies, removes, and restores database records via `insert`, `update`, `upsert`, `delete`, `undelete`, and `merge`. Standalone statements are all-or-nothing; `Database.*(records, false)` supports partial success returning typed result arrays.',
        simpleConcept: 'Standalone `insert list` is like mailing a bundle where one bad address sends the whole bundle back. `Database.insert(list, false)` delivers all 199 valid letters and hands you a clean list of the 1 failed address to fix.',
        businessUseCase: 'A nightly ERP sync upserts 200 Accounts using `Database.upsert(accts, Account.ERP_Id__c, false, AccessLevel.USER_MODE)` so one validation error logs cleanly without aborting 199 valid updates.',
        codeExample: {
          language: 'apex',
          title: 'Partial-Success DML With Result Inspection',
          source: `public with sharing class AccountSyncHelper {
    public static List<String> upsertPartial(List<Account> records) {
        List<String> errors = new List<String>();
        Database.UpsertResult[] results = Database.upsert(
            records,
            Account.AccountNumber,
            false,
            AccessLevel.USER_MODE
        );
        for (Database.UpsertResult ur : results) {
            if (!ur.isSuccess()) {
                errors.add(ur.getErrors()[0].getMessage());
            }
        }
        return errors;
    }
}`,
        },
        behindTheScenes: 'Empty DML lists (`if (records.isEmpty()) return;`) still guard against wasted invocations. Upserting by a non-unique External ID fails with `DUPLICATE_EXTERNAL_ID` when two rows match.',
        limitsAndSecurity: 'Transactions allow **150 DML statements** affecting up to **10,000 total rows**. Prefer `AccessLevel.USER_MODE` (or `as user`) to enforce CRUD, FLS, and sharing cleanly.',
        commonMistakes: [
          'Running `insert record` inside a `for` loop instead of collecting into a `List`.',
          'Using `Database.insert(list, false)` and never inspecting `isSuccess()` or `getErrors()` (silent data loss).',
        ],
        bestPractices: [
          'Always check `if (!list.isEmpty())` before executing DML.',
          'Always log or surface every failed `SaveResult` / `UpsertResult` entry.',
        ],
        interviewQuestions: [
          {
            question: 'When should you choose `Database.insert(list, false)` over `insert list`?',
            answer: 'Choose `Database.insert(list, false)` for batch jobs and integrations where valid rows should commit even if a few rows fail validation, while logging each failure via `SaveResult.getErrors()`.',
          },
          {
            question: 'What are the per-transaction DML limits in Salesforce?',
            answer: 'Up to **150 DML statements** and **10,000 total DML rows** processed per transaction.',
          },
        ],
        handsOnExercise: 'Business requirement: Given 3 `Account` records where 1 is intentionally missing the required `Name` field, run `Database.insert(accts, false)` and assert that exactly 2 Accounts succeed and 1 error message is captured cleanly.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_dml_section.htm'],
      },
      {
        slug: 'exception-handling-transaction-control',
        title: 'Exception Handling & Transaction Control (try-catch-finally, Custom Exceptions, Savepoint, Database.rollback())',
        summary: 'Handle failures cleanly with typed catches, custom domain exceptions, `finally` cleanup, and explicit `Savepoint` rollbacks.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Apex handles runtime errors with `try / catch / finally` blocks and custom classes extending `Exception`. For multi-step atomic writes, `Database.setSavepoint()` and `Database.rollback(sp)` revert database changes to a known checkpoint without crashing the caller.',
        simpleConcept: 'Think of a `Savepoint` like pressing Quick Save before a risky boss fight: if step 2 fails, `Database.rollback(sp)` rewinds the database cleanly back to right before step 1.',
        businessUseCase: 'An onboarding service creates an Account and primary Contact inside a `Savepoint`; if the Contact insert fails, it rolls back the orphan Account cleanly and throws a readable custom `OnboardingException`.',
        codeExample: {
          language: 'apex',
          title: 'Savepoint, Rollback & Custom Exception',
          source: `public class OnboardingException extends Exception {}

public with sharing class OnboardingService {
    public static Id registerCustomer(Account acct, Contact primary) {
        Savepoint sp = Database.setSavepoint();
        try {
            insert as user acct;
            primary.AccountId = acct.Id;
            insert as user primary;
            return acct.Id;
        } catch (DmlException ex) {
            Database.rollback(sp);
            throw new OnboardingException('Onboarding failed: ' + ex.getDmlMessage(0));
        }
    }
}`,
        },
        behindTheScenes: 'Static Apex variables in memory are **not** rolled back by `Database.rollback(sp)`—only database sObject changes revert. Also, `System.LimitException` is uncatchable by `try/catch`.',
        limitsAndSecurity: 'Both `setSavepoint()` and `rollback()` count as DML statements toward the 150-DML cap, and `setSavepoint()` counts as uncommitted work blocking later synchronous HTTP callouts.',
        commonMistakes: [
          'Writing empty `catch (Exception e) {}` blocks that swallow errors silently.',
          'Inserting an `Error_Log__c` record before calling `Database.rollback(sp)` and losing the log.',
        ],
        bestPractices: [
          'Catch specific exception types (`DmlException`, `QueryException`, `CalloutException`) before generic `Exception`.',
          'Publish `Publish Immediately` Platform Events when error logs must survive rollbacks.',
        ],
        interviewQuestions: [
          {
            question: 'Does `Database.rollback(sp)` reset static Apex variables in memory?',
            answer: 'No—it reverts only database sObject mutations performed after the savepoint; in-memory variables stay unchanged.',
          },
          {
            question: 'Can a `try/catch` block catch `System.LimitException`?',
            answer: 'No—`LimitException` is uncatchable and terminates the transaction immediately.',
          },
        ],
        handsOnExercise: 'Business requirement: Wrap creating an `Account` and an invalid `Contact` (missing `LastName`) inside `OnboardingService.registerCustomer()`. Assert that an `OnboardingException` is thrown and zero `Account` rows exist in the database afterward.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_transaction_control.htm'],
      },
      {
        slug: 'bulkification-governor-limits',
        title: 'Bulkification & Governor Limits',
        summary: 'Write Apex that scales identically for 1 record or 200+ records while staying safely under SOQL, DML, CPU, and Heap caps.',
        level: 'INTERMEDIATE',
        estimatedMinutes: 20,
        isPublicSample: false,
        definition: 'Bulkification is the practice of writing Apex to process collections of records (typically 200+ per batch) using minimal, constant SOQL queries and DML statements outside loops so transactions never breach governor limits.',
        simpleConcept: 'Buying groceries one apple per trip takes 200 trips to the store. Bulkification means putting all 200 apples in one cart and checking out once.',
        businessUseCase: 'A Data Loader update of 200 Opportunities hits `Too many SOQL queries: 101` with naive loop code; refactoring with `Set<Id>` + one query + `Map<Id, Account>` + one bulk `update` finishes in 1 SOQL and 1 DML.',
        codeExample: {
          language: 'apex',
          title: 'Bulkified Contact Counter Pattern',
          source: `public with sharing class AccountContactUpdater {
    public static void stampContactCount(Set<Id> accountIds) {
        if (accountIds.isEmpty()) return;
        Map<Id, Integer> counts = new Map<Id, Integer>();
        for (AggregateResult ar : [
            SELECT AccountId acctId, COUNT(Id) cnt
            FROM Contact
            WHERE AccountId IN :accountIds
            GROUP BY AccountId
        ]) {
            counts.put((Id) ar.get('acctId'), (Integer) ar.get('cnt'));
        }
        List<Account> toUpdate = new List<Account>();
        for (Id idVal : accountIds) {
            toUpdate.add(new Account(Id = idVal, NumberOfEmployees = counts.get(idVal) ?? 0));
        }
        update as user toUpdate;
    }
}`,
        },
        behindTheScenes: 'Key synchronous vs. async limits: Sync = 100 SOQL, 150 DML, 10,000 ms CPU, 6 MB Heap, 10,000 DML rows. Async = 200 SOQL, 150 DML, 60,000 ms CPU, 12 MB Heap, 10,000 DML rows.',
        limitsAndSecurity: 'Every trigger, Flow, and managed package sharing the same save contributes to cumulative CPU time, Heap, and DML row counts.',
        commonMistakes: [
          'Testing Apex only with 1 record instead of 200+ records.',
          'Executing SOQL or DML inside helper methods invoked from a `for` loop.',
        ],
        bestPractices: [
          'Design every Service method to accept `Set<Id>` or `List<SObject>`.',
          'Log `Limits.getQueries()` and `Limits.getCpuTime()` in performance-critical bulk tests.',
        ],
        interviewQuestions: [
          {
            question: 'Compare SOQL, CPU time, and Heap size limits between Synchronous and Asynchronous Apex.',
            answer: 'Synchronous: 100 SOQL, 10,000 ms CPU, 6 MB Heap. Asynchronous: 200 SOQL, 60,000 ms CPU, 12 MB Heap.',
          },
          {
            question: 'Why does hidden SOQL inside a helper method break bulkification?',
            answer: 'Calling a query-executing helper inside a 200-record loop still runs 200 SOQL queries in that transaction—exceeding the 100-query cap.',
          },
        ],
        handsOnExercise: 'Business requirement: Given 200 `Account` records linked to `Contact` rows, invoke `stampContactCount()` inside `Test.startTest()` / `Test.stopTest()` and assert `Limits.getQueries() <= 2` and `Limits.getDmlStatements() <= 2`.',
        officialReferences: ['https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm'],
      },
    ],
  },
];

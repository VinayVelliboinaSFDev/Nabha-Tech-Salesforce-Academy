import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 3 — Module 1 (Salesforce Fundamentals):
 * 5 complete, verified lessons reusing existing Batch 1–2 lessons.
 * Total honest authored count after Batch 3: 14 / 120.
 */
export const BATCH_3_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'sandboxes-release-cycles',
    moduleNumber: 1,
    title: 'Orgs, Sandboxes & Three Annual Releases',
    summary:
      'Compare Developer, Developer Pro, Partial Copy, and Full Sandboxes alongside Salesforce’s Spring, Summer, and Winter release lifecycle.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'A Salesforce Sandbox is an isolated copy of your production org metadata (and optionally data) used for safe development, integration testing, UAT, and release validation. Every production org runs on Salesforce’s multi-tenant cloud and receives three automatic seasonal releases each year (Spring, Summer, Winter).',
    whyNeeded:
      'Building or testing automation directly in production risks corrupting live customer data, sending unintended emails, or hitting governor limits during business hours. Sandboxes let teams develop and test in isolation before promoting changes.',
    businessUseCase:
      'An enterprise sales team maintains Developer Sandboxes for individual engineers, a Partial Copy Sandbox for QA/integration testing, and a Full Sandbox that mirrors production volume for UAT and load testing before deployment.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose the right Sandbox type',
        explanation:
          'Match storage, data copy needs, and refresh cadence (Developer: 200 MB / 1 day; Developer Pro: 1 GB / 1 day; Partial Copy: 5 GB / 5 days with template; Full: full prod data / 29 days).',
      },
      {
        stepNumber: 2,
        title: 'Develop & run unit tests',
        explanation:
          'Authors build metadata/Apex in Developer or Scratch Orgs and run automated tests before committing to Git.',
      },
      {
        stepNumber: 3,
        title: 'Validate in Partial / Full Sandbox',
        explanation:
          'Test integrations, data volume, and user acceptance during seasonal Sandbox Preview windows.',
      },
      {
        stepNumber: 4,
        title: 'Promote to Production',
        explanation:
          'Deploy validated metadata with CI/CD or Change Sets after confirming test coverage (>=75% overall, >0% per trigger).',
      },
    ],
    realWorldApplication:
      'During the Sandbox Preview window prior to Winter/Spring/Summer releases, DevOps teams refresh a designated preview sandbox early to catch breaking API or Flow changes weeks before production upgrades.',
    behindTheScenes:
      'Sandbox creation clones metadata schemas cleanly, masks email addresses by appending `.invalid` (preventing accidental customer emails), and assigns a distinct org ID and instance URL (`test.salesforce.com` login domain).',
    limitsAndSecurity:
      'Data masking is essential in Partial/Full sandboxes so real customer PII is never exposed to developers or QA contractors. Outbound emails default to System Email Only until deliberately enabled.',
    commonMistakes: [
      'Developing directly in Production instead of a Sandbox or Scratch Org.',
      'Forgetting that sandbox login uses `test.salesforce.com` rather than `login.salesforce.com`.',
      'Refreshing a sandbox containing unbacked-up in-progress metadata changes.',
    ],
    bestPractices: [
      'Track all metadata in Git so sandboxes remain disposable and reproducible.',
      'Keep at least one sandbox on the Preview release to catch regressions early.',
      'Mask PII in Partial Copy and Full Sandboxes using Salesforce Data Mask or post-copy Apex.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which Sandbox type mirrors production data and has a 29-day refresh interval?',
        answer:
          'A Full Sandbox copies all metadata and production data (or a template) and can be refreshed once every 29 days.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why does Salesforce append `.invalid` to user email addresses in a newly created sandbox?',
        answer:
          'To prevent automated emails, workflow alerts, and test runs inside the sandbox from accidentally emailing real employees or customers.',
      },
    ],
    handsOnExercise:
      'Design a 4-environment branching and sandbox promotion strategy (Dev → QA → UAT → Prod) for a 6-developer Salesforce team, naming the exact Sandbox type and refresh cadence for each stage.',
    knowledgeCheck: {
      question: 'Which login URL is used for Salesforce Sandboxes?',
      options: [
        'https://login.salesforce.com',
        'https://test.salesforce.com',
        'https://sandbox.force.com',
        'https://dev.salesforce.com',
      ],
      correctIndex: 1,
      explanation:
        'Standard Salesforce Sandboxes authenticate via `https://test.salesforce.com` (or their My Domain sandbox URL).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.deploy_sandboxes_parent.htm',
      ],
    },
  },
  {
    slug: 'fields-formulas-rollups',
    moduleNumber: 1,
    title: 'Custom Fields, Formulas & Roll-Up Summaries',
    summary:
      'Design clean custom fields, evaluate cross-object Formula fields at read time, and aggregate child records using native Roll-Up Summary fields.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Custom fields extend standard and custom objects with business-specific data types (Picklist, Currency, Lookup, Text, etc.). Formula fields compute read-only values dynamically at query time without storing redundant data, while Roll-Up Summary fields aggregate child records (COUNT, SUM, MIN, MAX) on the parent side of a Master-Detail relationship.',
    whyNeeded:
      'Derived values computed declaratively eliminate stale duplicated fields, reduce custom Apex trigger code, and guarantee consistency across reports, list views, and API responses.',
    businessUseCase:
      'An `Invoice__c` parent object calculates `Total_Amount__c` with a Roll-Up Summary (SUM of `Invoice_Line__c.Line_Total__c`), while each line item computes `Line_Total__c = Quantity__c * Unit_Price__c` using a Formula field.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose stored field vs. computed Formula',
        explanation:
          'Use stored fields for user-entered or historical snapshot values; use Formula fields for live derived calculations.',
      },
      {
        stepNumber: 2,
        title: 'Check Master-Detail prerequisite for Roll-Ups',
        explanation:
          'Native Roll-Up Summary fields require a Master-Detail relationship (lookup relationships need Flow/Apex or DLRS).',
      },
      {
        stepNumber: 3,
        title: 'Verify blank-field handling & compile size',
        explanation:
          'Decide whether blank values are treated as zeros or blanks in Formula expressions and keep formula compile size within limits.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Example Cross-Object Formula (Opportunity Discount Tier)',
      source: `IF(
  Amount >= 100000,
  "Enterprise",
  IF(Amount >= 25000, "Mid-Market", "SMB")
)`,
    },
    realWorldApplication:
      'Note that Roll-Up Summary fields referencing a cross-object formula or `TODAY()` cannot be used directly; keep Roll-Up filters deterministic on static child fields.',
    behindTheScenes:
      'Formula fields are calculated dynamically on read and do NOT fire triggers when their inputs on a related parent record change. Roll-Up Summary recalculations run during the save order of execution and re-fire parent validation/triggers.',
    limitsAndSecurity:
      'Standard limit is 25 Roll-Up Summary fields per object (can be increased by Salesforce Support). Formula fields respect FLS on the formula itself and still evaluate referenced fields in system context at runtime.',
    commonMistakes: [
      'Trying to create a native Roll-Up Summary field across a Lookup relationship.',
      'Assuming a Formula field recalculation fires an Apex trigger on the record.',
      'Ignoring blank-value handling in numeric or currency formulas.',
    ],
    bestPractices: [
      'Prefer Formula fields over triggers for simple read-only derived values.',
      'Use Roll-Up Summary fields when the relationship is Master-Detail.',
      'Document formula business rules in the field Description for future admins.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Can you create a native Roll-Up Summary field on a Lookup relationship?',
        answer:
          'No. Native Roll-Up Summary fields require a Master-Detail relationship (or specific standard pairs such as Opportunity-Account). For Lookup relationships, use Flow, Apex triggers, or aggregate SOQL.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Does a change to a referenced field on a parent object fire triggers on a child with a cross-object formula?',
        answer:
          'No. Formula fields are evaluated at read time and do not perform a DML update on the child record, so no child trigger fires.',
      },
    ],
    handsOnExercise:
      'Model an `Invoice__c` and `Invoice_Line__c` pair specifying which fields are stored, which use Formula fields, and which use a Roll-Up Summary field.',
    knowledgeCheck: {
      question: 'When are Salesforce Formula fields evaluated?',
      options: [
        'Only during nightly batch jobs',
        'Dynamically at read/query time',
        'Only inside before insert triggers',
        'Only when exported via Data Loader',
      ],
      correctIndex: 1,
      explanation:
        'Formula fields are computed dynamically whenever the record is read/queried and are not physically stored.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.fields_about_roll_up_summary_fields.htm',
      ],
    },
  },
  {
    slug: 'salesforce-record-ids',
    moduleNumber: 1,
    title: 'Salesforce Record IDs (15-Char vs 18-Char)',
    summary:
      'Understand key prefixes, case sensitivity of 15-character UI IDs, and how the 3-character checksum makes 18-character API IDs case-insensitive.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: true,
    conceptDefinition:
      'Every record in Salesforce has a globally unique identifier (ID) inside its org. The first 3 characters represent the object key prefix (e.g., `001` = Account, `003` = Contact, `006` = Opportunity, `500` = Case). Salesforce exposes both a 15-character case-sensitive ID and an 18-character case-insensitive ID with a 3-character checksum suffix.',
    whyNeeded:
      'External spreadsheets (like Excel `VLOOKUP`), SQL databases, and BI tools often compare text case-insensitively. Using 15-character IDs in those tools causes catastrophic false matches between distinct records.',
    businessUseCase:
      'When exporting Accounts to reconcile in Excel or sync with an ERP warehouse, always export the 18-character ID (or use the `CASESAFEID(Id)` formula) so `VLOOKUP` never merges two different Accounts.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Inspect the 3-character object prefix',
        explanation:
          'Characters 1–3 identify the SObject type (`001` Account, `003` Contact, `006` Opportunity, `500` Case).',
      },
      {
        stepNumber: 2,
        title: 'Compare 15-char vs. 18-char format',
        explanation:
          'The 15-char ID is case-sensitive (seen in classic/some report exports). The 18-char ID adds 3 checksum chars derived from uppercase flags of the three 5-char chunks.',
      },
      {
        stepNumber: 3,
        title: 'Convert safely with `CASESAFEID(Id)` or Apex `Id` type',
        explanation:
          'In Apex, casting a 15-char String to `Id` automatically returns the 18-char representation.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Converting 15-char ID to 18-char ID in Apex',
      source: `Id safeAccountId = (Id)'001000000000001';
System.debug('18-char safe ID: ' + String.valueOf(safeAccountId));`,
    },
    realWorldApplication:
      'Always store 18-character IDs (or better yet, dedicated External IDs) in integration middleware and analytics warehouses.',
    behindTheScenes:
      'Each of the first three 5-character segments is turned into a 5-bit binary number (1 for uppercase, 0 for lowercase/digit), mapping directly to one of 32 characters (`A–Z`, `0–5`) to form the 3-character checksum.',
    limitsAndSecurity:
      'Never hardcode org-specific Record IDs inside Apex triggers or Flows—IDs change across sandboxes and production. Use Custom Metadata Types, DeveloperName, or External IDs instead.',
    commonMistakes: [
      'Running Excel `VLOOKUP` on 15-character Salesforce IDs.',
      'Hardcoding a production Record ID in Apex or validation rules.',
      'Assuming custom object key prefixes are identical across all orgs.',
    ],
    bestPractices: [
      'Use `CASESAFEID(Id)` in reports meant for Excel reconciliation.',
      'Use `Id` types in Apex rather than raw `String` comparisons.',
      'Use DeveloperName / External ID instead of hardcoded Record IDs.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why does Salesforce have both 15-character and 18-character Record IDs?',
        answer:
          'The 15-character ID is case-sensitive, whereas the 18-character ID adds a 3-character checksum suffix making it safe for case-insensitive external tools like Excel and SQL warehouses.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What do the first three characters of a Salesforce Record ID represent?',
        answer:
          'They are the SObject key prefix identifying the object type (for example, `001` for Account, `003` for Contact, `006` for Opportunity, `500` for Case).',
      },
    ],
    handsOnExercise:
      'Identify the object type for IDs beginning with `001`, `003`, `006`, and `500`, and write an Apex one-liner converting a 15-char string to an 18-char `Id`.',
    knowledgeCheck: {
      question: 'Which Formula function converts a 15-character ID to an 18-character case-safe ID?',
      options: ['SAFEID(Id)', 'CASESAFEID(Id)', 'TOID18(Id)', 'UPPERID(Id)'],
      correctIndex: 1,
      explanation:
        'The built-in Salesforce formula function `CASESAFEID(Id)` converts a 15-character ID to its 18-character case-insensitive form.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.salesforce_id_length.htm',
      ],
    },
  },
  {
    slug: 'validation-rules-duplicate-rules',
    moduleNumber: 1,
    title: 'Validation Rules & Duplicate Management',
    summary:
      'Enforce data integrity declaratively using Validation Rules and prevent duplicate Accounts/Contacts/Leads with Matching and Duplicate Rules.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Validation Rules evaluate a boolean formula before a record is saved: when the formula evaluates to `true`, the save is blocked and a user-friendly error message is shown. Duplicate Management combines Matching Rules (how records are compared) and Duplicate Rules (what action to take: Allow & Alert or Block).',
    whyNeeded:
      'Clean CRM data prevents broken reporting, duplicate outreach to the same customer, and failed downstream ERP integrations.',
    businessUseCase:
      'A sales org blocks closing an Opportunity as `Closed Lost` unless `Loss_Reason__c` is filled in, and blocks duplicate `Account` creation matching on fuzzy `Name` + `BillingPostalCode`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Write Validation Rule error condition',
        explanation:
          'Remember: write the condition for the **invalid** state (`true` = block save).',
      },
      {
        stepNumber: 2,
        title: 'Configure Matching Rule',
        explanation:
          'Define exact or fuzzy match criteria across identifying fields (e.g., Email, Account Name + City).',
      },
      {
        stepNumber: 3,
        title: 'Activate Duplicate Rule',
        explanation:
          'Choose Alert vs. Block for Create and Edit operations, and configure sharing bypass mode carefully.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Validation Rule: Require Loss Reason on Closed Lost',
      source: `AND(
  ISPICKVAL(StageName, "Closed Lost"),
  ISBLANK(TEXT(Loss_Reason__c))
)`,
    },
    realWorldApplication:
      'Always include a Custom Permission bypass in Validation Rules (`NOT($Permission.Bypass_Validation)`) so controlled data migrations can load legacy records without toggling rules off globally.',
    behindTheScenes:
      'In the Order of Execution, custom Validation Rules run **after** `before` triggers and **before** Duplicate Rules and database save.',
    limitsAndSecurity:
      'Validation Rules execute in system context regardless of FLS. Duplicate Rules can be set to Enforce Sharing Rules (alerts only on visible rows) or Bypass Sharing Rules (detects hidden duplicates without exposing their field details).',
    commonMistakes: [
      'Writing a Validation Rule formula for the valid state instead of the invalid state.',
      'Forgetting that Validation Rules still block API/Data Loader saves unless bypassed cleanly.',
      'Using overly broad fuzzy matching that blocks legitimate branch-office Accounts.',
    ],
    bestPractices: [
      'Attach field-specific errors directly to the relevant field when possible.',
      'Add a Custom Permission bypass flag for migrations.',
      'Test Duplicate Rules in Alert-only mode before switching to Block.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'In a Salesforce Validation Rule, should the formula return TRUE or FALSE to block the record save?',
        answer:
          'TRUE. A Validation Rule defines the **error condition**—when it evaluates to TRUE, Salesforce blocks the save and displays the error message.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the difference between a Matching Rule and a Duplicate Rule?',
        answer:
          'A Matching Rule defines *how* two records are considered duplicates (exact/fuzzy criteria), while a Duplicate Rule defines *what action* Salesforce takes (Allow/Alert or Block) when a match is found.',
      },
    ],
    handsOnExercise:
      'Write a Validation Rule requiring `Discount__c <= 20` unless the running user has the `Approve_High_Discount` Custom Permission.',
    knowledgeCheck: {
      question: 'In the Save Order of Execution, when do Duplicate Rules run relative to Custom Validation Rules?',
      options: [
        'Before before-triggers',
        'After Custom Validation Rules and before database save',
        'After the database commit',
        'Only during manual exports',
      ],
      correctIndex: 1,
      explanation:
        'Duplicate Rules run right after Custom Validation Rules pass and before the record is saved to the database.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.duplicate_prevention_map_of_tasks.htm',
      ],
    },
  },
  {
    slug: 'page-layouts-lightning-pages',
    moduleNumber: 1,
    title: 'Page Layouts, Record Types & Lightning Pages',
    summary:
      'Understand how Record Types, Page Layouts, and Lightning Record Pages (Dynamic Forms) work together to tailor the Salesforce UI.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Record Types segment business processes and picklist values on an object. Page Layouts control classic field ordering, related lists, and requiredness. Lightning Record Pages (FlexiPages) control the modern Lightning Experience layout, component placement, visibility rules, and Dynamic Forms.',
    whyNeeded:
      'Different teams (e.g., B2B Sales vs. Partner Support) need tailored views, relevant picklist options, and uncluttered screens without duplicating objects.',
    businessUseCase:
      'An `Opportunity` object uses two Record Types—`New Business` and `Renewal`—each displaying different Sales Processes, picklist stages, and conditional Lightning components via Dynamic Forms.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define Record Types (only when processes differ)',
        explanation:
          'Assign distinct picklist values and business processes only when truly needed.',
      },
      {
        stepNumber: 2,
        title: 'Configure Page Layout baseline',
        explanation:
          'Maintain related lists, action overrides, and layout-level field properties.',
      },
      {
        stepNumber: 3,
        title: 'Enhance with Lightning App Builder & Dynamic Forms',
        explanation:
          'Use conditional visibility filters to show or hide tabs, sections, and custom LWCs dynamically.',
      },
    ],
    realWorldApplication:
      'Avoid creating excessive Record Types just to hide a few fields—use **Dynamic Forms** conditional visibility rules instead so reporting and automation stay simple.',
    behindTheScenes:
      'Page Layouts and Dynamic Forms control **UI visibility only**. They are NOT security boundaries—always enforce real data protection with CRUD, FLS, and Record-Level Sharing.',
    limitsAndSecurity:
      'Hiding a field on a Page Layout does NOT stop a user from querying it via Reports, List Views, or REST APIs if their Profile/Permission Set grants FLS Read access.',
    commonMistakes: [
      'Treating Page Layouts or Dynamic Forms as security controls instead of FLS.',
      'Creating 10 Record Types just to reorder fields on a single screen.',
      'Forgetting to activate a newly created Lightning Record Page for the target App/Profile.',
    ],
    bestPractices: [
      'Prefer Dynamic Forms for conditional field sections before adding new Record Types.',
      'Always back UI hiding with proper FLS when data is sensitive.',
      'Keep Lightning Record Pages focused for faster page load time.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'If a field is hidden from a user’s Page Layout, can they still see it via a Report or API?',
        answer:
          'Yes, if they have Field-Level Security (FLS) Read permission. Page Layouts control only the UI record view, not security.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you use Dynamic Forms instead of creating a new Record Type?',
        answer:
          'When the underlying business process and picklist values are the same and you only need conditional field visibility or cleaner section layouts.',
      },
    ],
    handsOnExercise:
      'Design an `Account` Lightning Record Page showing a `Strategic Account KPI` card only when `AnnualRevenue >= 1,000,000` using Dynamic Forms visibility rules.',
    knowledgeCheck: {
      question: 'Which feature is a true security boundary that blocks API and Report access to a field?',
      options: [
        'Page Layout hidden property',
        'Dynamic Forms visibility rule',
        'Field-Level Security (FLS)',
        'Lightning Tab visibility',
      ],
      correctIndex: 2,
      explanation:
        'Only Field-Level Security (FLS) restricts access to a field across UI, Reports, List Views, and APIs.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.dynamic_forms_overview.htm',
      ],
    },
  },
];

import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 17 — Module 8: Data Management & Large Data Volumes (Part 1 of 2, 6 lessons).
 * Covers data governance, Data Loader vs Import Wizard, migration architecture,
 * External IDs & upsert, SOQL selectivity, and LDV architecture.
 */
export const BATCH_17_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-data-management-basics',
    moduleNumber: 8,
    title: 'Salesforce Data Management & Governance',
    summary:
      'Maintain trusted CRM data through ownership, validation, duplicate rules, data hygiene metrics, and lifecycle governance.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      '**Data management** covers the policies, rules, and tools that keep Salesforce records accurate, complete, deduplicated, and compliant throughout their lifecycle—from ingestion and enrichment to archiving and deletion.',
    whyNeeded:
      'Poor CRM data destroys sales forecasting, breaks marketing automation, inflates storage costs, and causes users to abandon Salesforce for spreadsheets.',
    businessUseCase:
      'Before launching a global renewal campaign, a RevOps team configures **Matching Rules**, **Duplicate Rules**, standardized `Country`/`State` picklists, and clear data steward ownership to drop duplicate Accounts below 1%.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Assign business data owners & stewards',
        explanation:
          'Define who approves schema changes, resolves duplicates, and owns quality KPIs for Account, Contact, Lead, and Case.',
      },
      {
        stepNumber: 2,
        title: 'Prevent bad data at entry',
        explanation:
          'Combine required fields, picklists, validation rules, and Duplicate/Matching Rules at the UI and API entry points.',
      },
      {
        stepNumber: 3,
        title: 'Measure quality continuously',
        explanation:
          'Track completeness (missing emails/owners), uniqueness (duplicate counts), timeliness (stale opportunities), and storage consumption.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Preventing Duplicate External Key Values on Lead Intake',
      source: `// Declarative Matching + Duplicate Rules are preferred for fuzzy Account/Contact/Lead checks.
// In Apex, always normalize keys before comparing against a Set:
public static String normalizeEmail(String rawEmail) {
    return String.isBlank(rawEmail) ? null : rawEmail.trim().toLowerCase();
}`,
    },
    realWorldApplication:
      'Always turn on **State and Country/Territory Picklists** early in a new org to avoid thousands of inconsistent free-text entries (`US`, `USA`, `United States`).',
    behindTheScenes:
      'Salesforce Duplicate Management evaluates **Matching Rules** (fuzzy/exact field comparisons) and executes **Duplicate Rules** (`Allow` with alert/report, or `Block`) before records commit.',
    limitsAndSecurity:
      'Data storage is billed per org tier (each standard record typically counts ~2 KB toward data storage, regardless of actual text size). Protect PII with field-level security, Shield Platform Encryption where required, and retention rules.',
    commonMistakes: [
      'Relying solely on manual quarterly cleanup instead of preventing bad data at entry.',
      'Deleting records without understanding downstream Lookup/Master-Detail cascade impacts.',
    ],
    bestPractices: [
      'Standardize naming conventions, picklist values, and data dictionaries.',
      'Run periodic storage and duplicate-rate dashboards for leadership visibility.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How do Matching Rules and Duplicate Rules work together in Salesforce?',
        answer:
          'Matching Rules define *how* two records are compared to detect a potential duplicate (e.g., fuzzy Account Name + exact Billing City). Duplicate Rules define *what action* Salesforce takes when a match is found (Block, Allow with alert, or report).',
      },
      {
        difficulty: 'BASIC',
        question: 'How does Salesforce calculate standard record data storage consumption?',
        answer:
          'Most standard and custom object records count as a fixed 2 KB allocation toward org data storage, with certain exceptions like Person Accounts (4 KB) and Campaigns (8 KB).',
      },
    ],
    handsOnExercise:
      'Draft a lightweight data governance checklist for Account and Contact objects covering owner, required fields, matching rule, and archival trigger.',
    knowledgeCheck: {
      question: 'Which Salesforce feature defines whether a detected duplicate record is blocked or allowed with a warning?',
      options: ['Matching Rule', 'Duplicate Rule', 'Validation Rule', 'Assignment Rule'],
      correctIndex: 1,
      explanation:
        'Matching Rules define the comparison criteria, while Duplicate Rules control the runtime action (Block vs. Allow/Alert/Report).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.managing_data_overview.htm&type=5',
      ],
    },
  },
  {
    slug: 'data-loader-import-wizard',
    moduleNumber: 8,
    title: 'Data Loader vs Data Import Wizard',
    summary:
      'Choose the right import/export tool by record volume, supported objects, automation needs, scheduling, and delete/export requirements.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce provides two primary admin data tools: the browser-based **Data Import Wizard** (up to 50,000 records, simple guided UI, limited objects) and **Data Loader** (desktop/CLI client supporting up to 5 million records, any object, exports, deletes, and automation).',
    whyNeeded:
      'Picking the wrong tool leads to failed uploads, missing objects (Opportunities cannot use Import Wizard), or unnecessary complexity for small one-off CSV imports.',
    businessUseCase:
      'A sales ops analyst imports 2,000 Leads via **Data Import Wizard** (triggering no extra workflow headaches and catching duplicates automatically), while a developer loads 400,000 historical Opportunity records via **Data Loader** backed by Bulk API.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Compare record volume & object support',
        explanation:
          '≤ 50,000 records of Accounts, Contacts, Leads, Solutions, Campaign Members, or Custom Objects → Import Wizard. > 50,000 records, Opportunities, Cases, Products, Export, or Delete → Data Loader.',
      },
      {
        stepNumber: 2,
        title: 'Test a small sample in Sandbox first',
        explanation:
          'Always dry-run 10–20 representative rows to verify field mapping, date formats (`YYYY-MM-DD`), picklists, and trigger behavior.',
      },
      {
        stepNumber: 3,
        title: 'Archive success and error CSV outputs',
        explanation:
          'Keep generated `success*.csv` (for rollback IDs) and `error*.csv` (for remediation and re-run) files safely.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Quick Decision Matrix: Import Wizard vs Data Loader',
      source: `Feature                 | Data Import Wizard        | Data Loader
------------------------|---------------------------|---------------------------
Max records per run     | 50,000                    | 5,000,000 (Bulk API mode)
Standard objects        | Acc, Con, Lead, Sol, Camp | ALL standard + custom
Export / Delete         | No                        | Yes (incl. Hard Delete)
CLI / Scheduled runs    | No                        | Yes (Data Loader CLI)
De-duplicate option     | Built-in                  | Via External ID Upsert`,
    },
    realWorldApplication:
      'Use Data Loader’s **Insert null values** setting carefully during updates—leaving it off prevents blank CSV cells from accidentally wiping existing CRM fields.',
    behindTheScenes:
      'Data Loader defaults to SOAP API (batch size 200) unless **Use Bulk API** is enabled in settings, which switches loads to asynchronous high-throughput batches.',
    limitsAndSecurity:
      'Hard Delete bypasses the Recycle Bin permanently and requires explicit **Bulk API Hard Delete** user permission. Always verify backups before running mass deletes.',
    commonMistakes: [
      'Trying to import Opportunities or Cases with Data Import Wizard (unsupported).',
      'Enabling `Insert null values` unintentionally and overwriting valid field values.',
    ],
    bestPractices: [
      'Always map using External IDs or 18-character Salesforce IDs for updates/upserts.',
      'Re-run loads against a Sandbox with production-like triggers enabled before touching Production.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What are three key differences between Data Import Wizard and Data Loader?',
        answer:
          'Import Wizard handles up to 50,000 records for selected objects (Accounts, Contacts, Leads, Solutions, Campaign Members, and custom objects) in the browser with no export/delete support. Data Loader handles up to 5 million records, supports all objects, includes export/delete/hard delete, and can be automated via CLI.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why should you save the `success.csv` file generated by Data Loader?',
        answer:
          'It records the newly created 18-character Salesforce IDs for every inserted row, enabling fast rollback (delete), downstream child-object relationship mapping, and audit reconciliation.',
      },
    ],
    handsOnExercise:
      'Pick the right tool and operation (`insert`, `update`, `upsert`, `delete`, `export`) for 5 realistic scenarios: 800 Leads, 250,000 Opportunities, weekly CSV export, deleting 5,000 test Cases, and syncing 10,000 Contacts by ERP ID.',
    knowledgeCheck: {
      question: 'Which tool is required to import 120,000 Opportunity records into Salesforce?',
      options: ['Data Import Wizard', 'Data Loader (or Bulk API 2.0)', 'Schema Builder', 'Report Export'],
      correctIndex: 1,
      explanation:
        'Data Import Wizard is capped at 50,000 records and does not support Opportunities; use Data Loader or Bulk API 2.0.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.data_loader.htm&type=5',
      ],
    },
  },
  {
    slug: 'data-migration-architecture',
    moduleNumber: 8,
    title: 'Data Migration Architecture & Reconciliation',
    summary:
      'Plan end-to-end CRM data migrations with profiling, transformation, dependency sequencing, dry runs, and row/sum reconciliation.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Enterprise **data migration** is a disciplined ETL lifecycle: **Extract** from legacy systems, **Profile & Cleanse**, **Transform & Map** to the target Salesforce schema, **Load** in strict parent-before-child sequence, and **Reconcile** counts and totals.',
    whyNeeded:
      'Ad-hoc spreadsheet uploads cause broken lookup links, failed validation rules, triggered customer spam emails, and unverified financial totals during go-live.',
    businessUseCase:
      'Migrating 1.2M records from a legacy CRM follows strict load order: Users → Accounts → Contacts → Opportunities → OpportunityLineItems → Cases → Tasks/Notes, using `Legacy_External_Id__c` on every object.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Profile source data & store legacy keys',
        explanation:
          'Measure nulls, duplicates, invalid emails, and orphaned foreign keys. Create a unique indexed `Legacy_Id__c` External ID field on every migrated object.',
      },
      {
        stepNumber: 2,
        title: 'Sequence loads strictly parent-before-child',
        explanation:
          'Load owners (Users) first, then parent Accounts, Contacts, Opportunities, line items, and finally Activities/Cases/Attachments.',
      },
      {
        stepNumber: 3,
        title: 'Temporarily control automation & reconcile 100%',
        explanation:
          'Bypass noisy email alerts/assignment rules during load (via Custom Permission or bypass metadata), then compare source vs. Salesforce row counts and SUM(Amount) totals.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Standard Salesforce Migration Load Sequence',
      source: `1. Users & Roles (or map inactive legacy owners to Migration User)
2. Accounts (Parent Accounts first, then Child Accounts)
3. Contacts & AccountContactRelations
4. Products & Pricebooks
5. Opportunities & OpportunityLineItems
6. Cases, Contracts, Assets
7. Activities (Tasks/Events), Notes & ContentVersions (Files)
8. Re-enable automation & run reconciliation queries`,
    },
    realWorldApplication:
      'Always execute at least **two full mock migrations** (dress rehearsals) in a Full or Partial Copy Sandbox before scheduling the production cutover weekend.',
    behindTheScenes:
      'Self-referential hierarchies (like `Account.ParentId`) require either a two-pass load (insert all Accounts first, then update `ParentId` via External ID) or strict topological depth ordering.',
    limitsAndSecurity:
      'Enable **Audit Field Editing** (`Create Audit Fields`) only via a temporary Permission Set for migration users so historical `CreatedDate` and `CreatedById` can be preserved on insert.',
    commonMistakes: [
      'Leaving customer-facing email Flows active during migration and spamming thousands of customers.',
      'Skipping financial reconciliation (row counts match, but `SUM(Amount)` is off due to currency formatting).',
    ],
    bestPractices: [
      'Use Custom Permissions inside validation rules/triggers/Flows so migration users can selectively bypass noisy automation.',
      'Never overwrite `CreatedDate` after insert—audit fields are settable on insert only.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you preserve original `CreatedDate` and `CreatedById` values when migrating historical data?',
        answer:
          'Enable "Set Audit Fields upon Record Creation" in User Interface settings, assign the corresponding Permission Set temporarily to the migration user, and populate those fields during the initial **insert** (they cannot be updated afterward).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How should you migrate an Account hierarchy containing `ParentId` references?',
        answer:
          'Perform a two-pass load: first upsert all Accounts with their `Legacy_Id__c` External ID (leaving `ParentId` blank), then run a second update/upsert pass mapping `Parent.Legacy_Id__c` once every parent exists.',
      },
    ],
    handsOnExercise:
      'Write a cutover runbook checklist covering pre-load checks, automation bypass, load order, reconciliation SQL/SOQL queries, and go/no-go rollback criteria.',
    knowledgeCheck: {
      question: 'When migrating historical Accounts and Contacts, which object must be loaded first?',
      options: ['Contacts', 'Accounts', 'Tasks', 'OpportunityLineItems'],
      correctIndex: 1,
      explanation:
        'Parent records (Accounts) must exist before child records (Contacts) can populate their `AccountId` lookup relationship.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.set_audit_fields_enable.htm&type=5',
      ],
    },
  },
  {
    slug: 'external-ids-upsert-keys',
    moduleNumber: 8,
    title: 'External IDs, Unique Keys & Idempotent Upsert',
    summary:
      'Link external systems cleanly using indexed External ID fields, unique constraints, and relationship-resolving upserts.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'An **External ID** is a custom field (`Text`, `Number`, `Email`, or `Auto Number`) marked as a foreign system’s unique identifier. Salesforce **automatically indexes** External ID fields, enabling fast queries and **idempotent `upsert`** operations.',
    whyNeeded:
      'Without External IDs, integrations must query Salesforce first to retrieve 18-character IDs before deciding whether to insert or update—doubling API calls and introducing race-condition duplicates.',
    businessUseCase:
      'A billing system upserts `Invoice__c` records keyed by `ERP_Invoice_Number__c` and links each invoice to its parent Account using `Account.ERP_Customer_Id__c`—without ever knowing the Salesforce `001...` Account ID.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose the right field type & Unique flag',
        explanation:
          'Check both **External ID** and **Unique** (case-insensitive or sensitive as required) on keys representing a true 1:1 external identity.',
      },
      {
        stepNumber: 2,
        title: 'Use `upsert` in Apex or Bulk/REST APIs',
        explanation:
          'Salesforce automatically inserts when no match exists, updates when 1 match exists, and throws an error when duplicate non-unique matches exist.',
      },
      {
        stepNumber: 3,
        title: 'Populate parent lookups via External ID references',
        explanation:
          'Assign `new Account(ERP_Customer_Id__c = \'CUST-101\')` on child records so Salesforce resolves the parent `AccountId` server-side.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Idempotent Upsert With Parent External ID Resolution',
      source: `public static void upsertInvoices(List<InvoicePayload> payloads) {
    List<Invoice__c> records = new List<Invoice__c>();
    for (InvoicePayload p : payloads) {
        records.add(new Invoice__c(
            ERP_Invoice_Number__c = p.invoiceNumber,
            Amount__c = p.amount,
            // Resolves parent AccountId without a preceding SOQL query!
            Account__r = new Account(ERP_Customer_Id__c = p.customerId)
        ));
    }
    Database.upsert(records, Invoice__c.ERP_Invoice_Number__c, false);
}`,
    },
    realWorldApplication:
      'Every object supports up to **25 External ID** fields (total across `Text`, `Number`, `Email`, and `Auto Number`).',
    behindTheScenes:
      'Salesforce automatically creates a **custom database index** for every External ID field, accelerating both `WHERE Ext_Id__c = :val` selectivity and upsert matching.',
    limitsAndSecurity:
      'If an External ID is *not* marked Unique and two records share the same value, `upsert` fails for that row with `DUPLICATE_EXTERNAL_ID`. Always make true integration keys Unique.',
    commonMistakes: [
      'Forgetting to mark an External ID field as **Unique**, allowing accidental duplicate keys.',
      'Querying parent IDs with an extra SOQL call when parent External ID references resolve them in one DML step.',
    ],
    bestPractices: [
      'Use immutable system-generated surrogate IDs (never mutable emails or company names) as External IDs.',
      'Use `Database.upsert(list, externalIdField, false)` for partial-success error handling.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What happens during an `upsert` if two existing records share the same non-unique External ID value?',
        answer:
          'Salesforce cannot determine which record to update and rejects that row with a `DUPLICATE_EXTERNAL_ID` error. Marking the External ID field as **Unique** prevents this ambiguity.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How can you link a child record to its parent during an Apex `upsert` without querying the parent’s Salesforce ID?',
        answer:
          'Populate the parent relationship field (`Account__r = new Account(ERP_Customer_Id__c = extId)`) using a unique External ID on the parent object.',
      },
    ],
    handsOnExercise:
      'Refactor an integration helper that runs a SOQL query to look up `Account.Id` by `ERP_Customer_Id__c` so it links the parent directly in one `Database.upsert` call.',
    knowledgeCheck: {
      question: 'Which statement about Salesforce External ID fields is TRUE?',
      options: [
        'They cannot be used in SOQL WHERE clauses',
        'Salesforce automatically indexes them for faster queries and upserts',
        'They are automatically Unique without checking the Unique box',
        'They only support Checkbox and Picklist field types',
      ],
      correctIndex: 1,
      explanation:
        'Salesforce automatically creates a database index on External ID fields to accelerate upserts and selective SOQL filters.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_dml_examples_upsert.htm',
      ],
    },
  },
  {
    slug: 'soql-query-optimisation-selectivity',
    moduleNumber: 8,
    title: 'SOQL Query Optimisation & Selectivity',
    summary:
      'Prevent non-selective query exceptions and slow pages using indexed filters, leading wildcards avoidance, and the Query Plan tool.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A SOQL query is **selective** when its `WHERE` clause filters on indexed fields that match a small enough fraction of total table rows for the Salesforce Query Optimizer to use an index scan instead of a full table scan.',
    whyNeeded:
      'On objects with > 200,000 rows, non-selective queries in Apex/triggers throw `System.QueryException: Non-selective query against large object type`, halting production transactions immediately.',
    businessUseCase:
      'A Case trigger running `WHERE Subject LIKE \'%refund%\'` timed out on 1.5M Cases. Switching to indexed `AccountId IN :accIds AND CreatedDate >= LAST_N_DAYS:30` dropped query time from 4,200 ms to 35 ms.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Filter on standard or custom indexed fields',
        explanation:
          'Standard indexes include `Id`, `Name`, `OwnerId`, `CreatedDate`, `SystemModstamp`, `RecordTypeId`, lookups/master-detail fields, and External IDs/Unique fields.',
      },
      {
        stepNumber: 2,
        title: 'Keep filters sargable (index-friendly)',
        explanation:
          'Avoid leading wildcards (`LIKE \'%abc\'`), negative operators (`!=`, `NOT IN`), `NULL` checks on large sets, and non-deterministic formula fields.',
      },
      {
        stepNumber: 3,
        title: 'Inspect the Query Plan tool',
        explanation:
          'Check `Leading Operation Type` (`Index` vs `TableScan`), `Cardinality`, and `Relative Cost`. Target a cost **< 1.0** using index operations.',
      },
    ],
    codeExample: {
      language: 'soql',
      title: 'Non-Selective vs Selective SOQL',
      source: `-- BAD: Leading wildcard + unindexed text field forces TableScan
SELECT Id, CaseNumber FROM Case WHERE Subject LIKE '%urgent%'

-- GOOD: Indexed lookup + indexed date bound enables Index scan
SELECT Id, CaseNumber
FROM Case
WHERE AccountId IN :accountIds
  AND CreatedDate = LAST_N_DAYS:30`,
    },
    realWorldApplication:
      'Standard selectivity thresholds: **30%** of the first million records, plus **15%** of records after the first million (or **10%** / **5%** for custom indexes, capped at 1M / 333,333 rows for classic thresholds—always validate with the Query Plan tool).',
    behindTheScenes:
      'The Query Optimizer estimates row cardinality using pre-computed statistics refreshed periodically. If a filter’s cost exceeds `1.0`, it falls back to a full table scan.',
    limitsAndSecurity:
      'Use `WITH USER_MODE` and select **only required fields** to reduce heap usage and payload serialization overhead alongside selectivity.',
    commonMistakes: [
      'Filtering on a cross-object or non-deterministic formula field (cannot be indexed).',
      'Using `!= \'Closed\'` when `Status IN (\'New\', \'Working\')` can leverage an index.',
    ],
    bestPractices: [
      'Enable Query Plan in Developer Console / Salesforce CLI (`sf data query --use-tooling-api` or Query Plan API) during code reviews.',
      'Always combine indexed predicates with `AND` instead of unindexed `OR` branches.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which SOQL `WHERE` clause patterns prevent the Query Optimizer from using an index?',
        answer:
          'Leading wildcards (`LIKE \'%term\'`), negative comparisons (`!=`, `NOT IN`), filtering on unindexed Long Text/Multi-Select Picklists, and filtering on non-deterministic formula fields.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What Relative Cost value in the Query Plan tool indicates a healthy selective query?',
        answer:
          'A Relative Cost below **1.0** generally means the optimizer prefers using an index rather than performing a full TableScan.',
      },
    ],
    handsOnExercise:
      'Rewrite `SELECT Id FROM Contact WHERE Email LIKE \'%@acme.com\' AND Status__c != \'Archived\'` into a selective query using indexed fields and explain what you check in Query Plan.',
    knowledgeCheck: {
      question: 'Which of the following is most likely to force a full TableScan on a 500,000-row object?',
      options: [
        'WHERE Id = :recordId',
        'WHERE External_Id__c = :extId',
        'WHERE Subject LIKE \'%invoice%\'',
        'WHERE CreatedDate = TODAY',
      ],
      correctIndex: 2,
      explanation:
        'A leading wildcard (`%invoice%`) on an unindexed text field cannot seek efficiently through a B-tree index and triggers a TableScan.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.salesforce_large_data_volumes_bp.meta/salesforce_large_data_volumes_bp/ldv_deployments_infrastructure_indexes.htm',
      ],
    },
  },
  {
    slug: 'large-data-volume-ldv-architecture',
    moduleNumber: 8,
    title: 'Large Data Volume (LDV) Architecture',
    summary:
      'Design orgs that stay fast at tens of millions of records using archiving, skinny tables, PK chunking, selective queries, and sharing hygiene.',
    level: 'ADVANCED',
    estimatedMinutes: 22,
    isPublicSample: false,
    conceptDefinition:
      '**Large Data Volume (LDV)** generally begins when an object holds **millions of records** (commonly 2M+ rows on a single object), where unindexed queries, wide tables, heavy sharing rules, and naive reports degrade noticeably.',
    whyNeeded:
      'Designs that feel instant in a 500-record Sandbox can crash with timeouts, lock errors, and non-selective query exceptions once production crosses 5–10 million records.',
    businessUseCase:
      'A telecom org storing 45M `Case` and `Service_Event__c` records keeps live operational tables under 3M rows via scheduled **archiving to Big Objects/external storage**, uses **custom indexes** on hot report filters, and eliminates ownership skew.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Minimize hot table size via archiving',
        explanation:
          'Keep only active/recent records (e.g., 18–24 months) in standard sObjects; archive older history to Big Objects or an external data lake.',
      },
      {
        stepNumber: 2,
        title: 'Optimize queries, indexes & skinny tables',
        explanation:
          'Index high-selectivity filters and—when needed for extreme read workloads—request Salesforce Support to enable **Skinny Tables** (denormalized shadow tables uniting standard + custom columns).',
      },
      {
        stepNumber: 3,
        title: 'Protect sharing recalculation & bulk extracts',
        explanation:
          'Minimize criteria-based sharing rules on LDV objects, use **Parallel/Defer Sharing Calculations** during mass loads, and use **Bulk API 2.0** (or PK Chunking in Bulk 1.0) for huge exports.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'LDV Architecture Mitigation Toolkit',
      source: `Symptom                              | Primary Mitigation
-------------------------------------|---------------------------------------
Slow SOQL / Non-selective errors     | Custom Indexes, Selective WHERE, Skinny Table
Timeouts exporting 10M+ records      | Bulk API 2.0 Query (auto-chunked)
Slow sharing recalculation           | Defer Sharing Calc, reduce complex rules
High storage & degraded reports      | Archiving policy + Big Objects / External Obj
UNABLE_TO_LOCK_ROW in parallel loads | Sort by ParentId, eliminate Data Skew`,
    },
    realWorldApplication:
      'Always test LDV designs with realistic **volume, skew, and sharing rule complexity**—not just a handful of rows in a Developer Edition org.',
    behindTheScenes:
      'Under the hood, Salesforce stores standard and custom fields in separate internal tables that must be joined at runtime. **Skinny Tables** avoid that join for selected frequently queried columns (read-only optimization maintained transparently by the platform).',
    limitsAndSecurity:
      'Skinny tables cannot hold formula fields or cross-object references, and are capped at 100 columns. They require a Salesforce Support request and should follow indexing/archiving first.',
    commonMistakes: [
      'Requesting Skinny Tables before fixing basic non-selective SOQL filters and missing custom indexes.',
      'Running synchronous triggers that query unindexed child tables on every save.',
    ],
    bestPractices: [
      'Design an archiving and retention policy *before* going live on high-growth objects.',
      'Monitor query execution times and Bulk API job performance proactively.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'What is a Salesforce Skinny Table and why does it speed up LDV queries?',
        answer:
          'A Skinny Table is a Salesforce-maintained internal table that combines frequently accessed standard and custom fields (without soft-deleted rows) into one structure, avoiding internal runtime joins and speeding up selective queries and reports on multi-million-row objects.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Name four core strategies for maintaining performance on a 20-million-record Salesforce object.',
        answer:
          '1) Archive inactive historical records to Big Objects or external storage, 2) add custom indexes and write selective queries, 3) prevent data/ownership skew and minimize complex sharing rules, and 4) use Bulk API 2.0 for large data loads/extracts.',
      },
    ],
    handsOnExercise:
      'Assess a hypothetical 30M-row `Telemetry_Log__c` object used in support tickets and design a complete LDV plan covering retention, indexing, querying, and archival.',
    knowledgeCheck: {
      question: 'Which approach eliminates the *root cause* of multi-million-row bloat on operational Salesforce objects?',
      options: [
        'Increasing Apex CPU limit',
        'Archiving old inactive records off the primary object',
        'Converting all Lookup fields to Text',
        'Removing all Validation Rules',
      ],
      correctIndex: 1,
      explanation:
        'Keeping active sObjects lean by archiving historical inactive records directly reduces index size, table scans, report latency, and storage costs.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.salesforce_large_data_volumes_bp.meta/salesforce_large_data_volumes_bp/ldv_deployments_introduction.htm',
      ],
    },
  },
];

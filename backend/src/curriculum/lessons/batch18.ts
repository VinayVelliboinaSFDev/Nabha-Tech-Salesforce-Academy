import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 18 — Completes Module 8: Data Management & LDV (12 / 12).
 * Milestone: 8 / 10 Modules COMPLETE, 96 / 120 lessons (80.0%).
 */
export const BATCH_18_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-indexing-query-plans',
    moduleNumber: 8,
    title: 'Standard, Custom & Composite Indexes',
    summary:
      'Understand which fields Salesforce indexes automatically, when to request custom/two-column indexes, and how to read Query Plan output.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce maintains **standard indexes** automatically (`Id`, `Name`, `OwnerId`, `CreatedDate`, `SystemModstamp`, `RecordTypeId`, lookups, master-detail, External IDs, Unique fields) and allows **custom indexes** (including **two-column composite indexes**) on eligible fields via Salesforce Support.',
    whyNeeded:
      'Knowing what is already indexed prevents wasted support tickets and helps developers choose the right field types (`External ID`, `Lookup`, deterministic formulas) up front.',
    businessUseCase:
      'A high-volume `Order__c` object is constantly filtered by `Region__c = :r AND Status__c = :s`. Requesting a custom index (or composite two-column index) eliminates full table scans and restores sub-100ms response times.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Leverage standard indexes first',
        explanation:
          'Check whether your query can filter on `Id`, `AccountId`, `OwnerId`, `CreatedDate`, or an `External ID` field before requesting a custom index.',
      },
      {
        stepNumber: 2,
        title: 'Verify custom-index eligibility',
        explanation:
          'Eligible types include Picklist, Text (≤ 255), Number, Date/Datetime, Checkbox, and **deterministic** formula fields. Ineligible: Multi-Select Picklist, Long/Rich Text, encrypted fields (classic), and non-deterministic formulas.',
      },
      {
        stepNumber: 3,
        title: 'Validate index usage in Query Plan',
        explanation:
          'Confirm `Leading Operation Type = Index` and `Cost < 1.0`. Watch out for `NULL` values—standard indexes exclude nulls by default unless custom-configured.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Reading Query Plan Output Fields',
      source: `Fields Explained:
- Leading Operation Type : Index (good) vs TableScan (slow) vs Sharing
- SObject Cardinality    : Estimated rows in the table
- Cardinality            : Estimated rows returned by the filter
- Relative Cost          : Optimizer cost score (< 1.0 targets Index usage)
- Notes                  : Explains why an index was skipped (e.g. non-selective)`,
    },
    realWorldApplication:
      'Mark custom integration/lookup text fields as **External ID** yourself to get an immediate self-service custom index with zero Support wait time!',
    behindTheScenes:
      'Salesforce maintains separate index tables for custom fields and updates them synchronously during DML, which is why over-indexing dozens of fields slightly increases write latency.',
    limitsAndSecurity:
      'Custom indexes on standard/custom fields count against per-object custom index limits (typically 20 custom indexes per object). Always confirm queries actually hit the index in Query Plan after creation.',
    commonMistakes: [
      'Assuming a formula field using `TODAY()` or `NOW()` (non-deterministic) can be indexed.',
      'Filtering on `My_Custom_Field__c = NULL` and expecting a standard index to accelerate it.',
    ],
    bestPractices: [
      'Use `External ID` checkbox on high-cardinality key text/number fields for instant indexing.',
      'Pair custom indexes with regular Query Plan checks after data volume doubles.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which formula fields are eligible for a Salesforce custom index?',
        answer:
          'Only **deterministic** formula fields—those whose values never change over time without a record update (so formulas using `TODAY()`, `NOW()`, or cross-object dynamic fields are generally ineligible).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the fastest self-service way to add an index to a custom Text field without opening a Salesforce Support case?',
        answer:
          'Mark the custom Text field as an **External ID** (and Unique if appropriate). Salesforce automatically creates and maintains a custom index for External ID fields.',
      },
    ],
    handsOnExercise:
      'Audit three custom fields (`Region__c` Picklist, `Notes__c` Long Text Area, `Days_Open__c` formula using `TODAY()`) and explain which can be indexed and why.',
    knowledgeCheck: {
      question: 'Which field type CANNOT have a standard or custom database index in Salesforce?',
      options: ['External ID Text field', 'Lookup field', 'Long Text Area field', 'Date field'],
      correctIndex: 2,
      explanation:
        'Long Text Area, Rich Text Area, and Multi-Select Picklist fields cannot be indexed in Salesforce.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.salesforce_large_data_volumes_bp.meta/salesforce_large_data_volumes_bp/ldv_deployments_infrastructure_indexes.htm',
      ],
    },
  },
  {
    slug: 'record-locking-concurrency',
    moduleNumber: 8,
    title: 'Record Locking, UNABLE_TO_LOCK_ROW & Concurrency',
    summary:
      'Diagnose and prevent `UNABLE_TO_LOCK_ROW` errors caused by parent-child lock propagation, roll-ups, and parallel Bulk/Queueable jobs.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'To preserve data integrity, Salesforce acquires row-level database locks during DML and **propagates locks upward** from child records to parent records (especially Master-Detail parents and Accounts during Ownership/Roll-Up updates). Concurrent threads touching the same lock collide with **`UNABLE_TO_LOCK_ROW`**.',
    whyNeeded:
      'Parallel integrations, Bulk API 2.0 loads, and high-concurrency Case/Order updates routinely fail unpredictably unless lock order and contention are engineered intentionally.',
    businessUseCase:
      'Updating 1,000 `Case` records owned by a single `Generic Integrations` Account in parallel caused frequent `UNABLE_TO_LOCK_ROW` errors. Sorting batches by `AccountId` and using `FOR UPDATE` / retries reduced failures to zero.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Understand lock wait behavior (~10 seconds)',
        explanation:
          'When Thread B tries to lock a row held by Thread A, Salesforce waits up to ~10 seconds before throwing `UNABLE_TO_LOCK_ROW`.',
      },
      {
        stepNumber: 2,
        title: 'Reduce contention at the source',
        explanation:
          'Keep transactions short, eliminate Account/Ownership skew, sort Bulk CSV loads by `ParentId`, and defer heavy roll-ups to asynchronous aggregation where possible.',
      },
      {
        stepNumber: 3,
        title: 'Use `FOR UPDATE` deterministically & retry transiently',
        explanation:
          'Lock parent records in consistent `ORDER BY Id` order to avoid deadlocks, and add bounded retry logic for `UNABLE_TO_LOCK_ROW` in async jobs.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Deterministic Pessimistic Locking with FOR UPDATE',
      source: `public with sharing class InventoryLockService {
    public static void reserveStock(Map<Id, Integer> qtyByProductId) {
        // ORDER BY Id prevents A->B vs B->A deadlocks across concurrent transactions
        List<Inventory__c> rows = [
            SELECT Id, Available_Qty__c
            FROM Inventory__c
            WHERE Id IN :qtyByProductId.keySet()
            ORDER BY Id
            FOR UPDATE
        ];
        for (Inventory__c row : rows) {
            Integer needed = qtyByProductId.get(row.Id);
            if (row.Available_Qty__c < needed) {
                throw new IllegalArgumentException('Insufficient stock for ' + row.Id);
            }
            row.Available_Qty__c -= needed;
        }
        update rows;
    }
}`,
    },
    realWorldApplication:
      'Bulk API 2.0 jobs support **Serial** vs **Parallel** concurrency considerations; when parallel locks flare up on a single skewed parent, group/sort rows by `ParentId` before upload.',
    behindTheScenes:
      'Master-Detail child inserts/updates lock the parent record (especially if Roll-Up Summary fields exist). Even Lookup inserts can lock parent rows when Lookup filters or sharing rules evaluate.',
    limitsAndSecurity:
      'Using `FOR UPDATE` holds locks until the end of the Apex transaction—never make outbound callouts or run slow processing while holding row locks.',
    commonMistakes: [
      'Acquiring `FOR UPDATE` locks in arbitrary order across two transactions (risking deadlocks).',
      'Failing to retry `UNABLE_TO_LOCK_ROW` inside idempotent async/Queueable workers.',
    ],
    bestPractices: [
      'Always sort `FOR UPDATE` queries by `Id` for deterministic lock ordering.',
      'Push expensive non-transactional side effects (emails, ERP callouts) to async transactions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Why do parallel inserts of Child records under the same Parent Account trigger `UNABLE_TO_LOCK_ROW`?',
        answer:
          'When children are inserted/updated, Salesforce often locks the parent Account (for roll-ups, sharing recalculation, or Master-Detail integrity). Two concurrent threads competing for the same parent row collide after the lock wait timeout.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'How does `ORDER BY Id FOR UPDATE` help prevent database deadlocks?',
        answer:
          'It ensures every concurrent transaction acquires locks on the same set of records in the exact same order, eliminating circular wait conditions between Transaction A and Transaction B.',
      },
    ],
    handsOnExercise:
      'Diagnose a failing Bulk API 2.0 load of 200,000 `OrderItem__c` rows throwing `UNABLE_TO_LOCK_ROW` on parent `Account` records and list 3 immediate fixes.',
    knowledgeCheck: {
      question: 'Which SOQL clause acquires a pessimistic row lock on queried records for the remainder of the Apex transaction?',
      options: ['WITH LOCK', 'FOR UPDATE', 'LOCK ROWS', 'WITH SECURITY_ENFORCED'],
      correctIndex: 1,
      explanation:
        'Appending `FOR UPDATE` to a SOQL query locks returned records until the transaction commits or rolls back, preventing concurrent lost updates.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/langCon_apex_locking_statements.htm',
      ],
    },
  },
  {
    slug: 'data-skew-prevention',
    moduleNumber: 8,
    title: 'Account, Ownership & Lookup Data Skew',
    summary:
      'Spot and fix the three classic Salesforce skew traps—Account skew, Ownership skew, and Lookup skew—when one parent holds > 10,000 children.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Data skew** occurs when a disproportionately large number of records (**rule of thumb: > 10,000 children**) relate to a single parent Account (**Account Skew**), single User (**Ownership Skew**), or single Lookup target (**Lookup Skew**).',
    whyNeeded:
      'Skew causes severe `UNABLE_TO_LOCK_ROW` errors during DML and forces massive sharing recalculations whenever an owner or parent Account changes roles.',
    businessUseCase:
      'A B2C company attached 450,000 anonymous web Contacts to one `"Unassigned Web Customers"` Account. Re-distributing them into regional/sharded bucket Accounts (≤ 10,000 each) eliminated sharing freezes immediately.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Detect skew proactively with aggregate SOQL',
        explanation:
          'Group by `AccountId`, `OwnerId`, or lookup field with `HAVING COUNT(Id) > 10000` to catch skewed parents early.',
      },
      {
        stepNumber: 2,
        title: 'Fix Account & Lookup skew via sharding',
        explanation:
          'Distribute orphan/generic records across a pool of bucket Accounts (`Web_Bucket_01` ... `Web_Bucket_50`) keeping each under 10,000 children.',
      },
      {
        stepNumber: 3,
        title: 'Fix Ownership skew via Role Hierarchy placement',
        explanation:
          'For integration/placeholder users holding > 10,000 records, assign **no Role** (keeps them out of role-hierarchy sharing recalculation) or distribute ownership across regional queues/users.',
      },
    ],
    codeExample: {
      language: 'soql',
      title: 'Detecting Account Data Skew Quickly',
      source: `-- Identify Accounts owning more than 10,000 Contact records
SELECT AccountId, COUNT(Id) contactCount
FROM Contact
GROUP BY AccountId
HAVING COUNT(Id) > 10000
ORDER BY COUNT(Id) DESC
LIMIT 20`,
    },
    realWorldApplication:
      'Use **Person Accounts** for B2C models where individuals do not share a corporate parent, avoiding artificial "Unassigned" bucket Accounts altogether.',
    behindTheScenes:
      'When a skewed User’s Role changes, Salesforce must recalculate sharing for every single owned record and its children—which can stall unrelated admin setups for hours.',
    limitsAndSecurity:
      'Group membership skew (huge Public Groups or nested Roles) similarly slows down sharing rule recalculations—flatten role trees where possible.',
    commonMistakes: [
      'Creating a single `"Default Account"` or `"Dummy Owner"` for all unmapped web/ERP leads.',
      'Placing an automated Data Migration User at the top of a busy Role Hierarchy.',
    ],
    bestPractices: [
      'Keep child-per-parent and records-per-single-owner ratios below 10,000 whenever feasible.',
      'Assign **no Role** to placeholder integration users that own skewed unshared records.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What are the three main types of Salesforce data skew?',
        answer:
          '1) **Account Skew** (> 10,000 Contacts/Cases/Opps under one Account), 2) **Ownership Skew** (> 10,000 records owned by one User), and 3) **Lookup Skew** (> 10,000 records referencing one custom Lookup target).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you mitigate Ownership Skew if a single integration user must own 50,000 archival records?',
        answer:
          'Do not assign a Role to that integration user (preventing role hierarchy sharing recalculations), keep OWD private or redistribute ownership across balanced regional users/queues where sharing access allows.',
      },
    ],
    handsOnExercise:
      'Write two aggregate SOQL queries to detect Account Skew (on `Case`) and Ownership Skew (on `Account`) in a sandbox or sample schema.',
    knowledgeCheck: {
      question: 'Roughly what threshold of child records under a single Account is Salesforce’s classic warning sign for Account Data Skew?',
      options: ['100', '1,000', '10,000', '10,000,000'],
      correctIndex: 2,
      explanation:
        'Salesforce recommends avoiding more than **10,000 child records** associated with a single parent Account (or owned by a single User) to prevent locking and sharing bottlenecks.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.salesforce_large_data_volumes_bp.meta/salesforce_large_data_volumes_bp/ldv_deployments_infrastructure_skew.htm',
      ],
    },
  },
  {
    slug: 'data-archiving-retention-big-objects',
    moduleNumber: 8,
    title: 'Data Archiving, Retention & Big Objects',
    summary:
      'Control storage growth and preserve audit compliance by moving cold historical data to Big Objects or external archives.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Data archiving** moves inactive historical records out of expensive, performance-sensitive operational sObjects into cold storage—either **Salesforce Big Objects** (`__b`, built for billions of rows) or external cloud warehouses (AWS S3, Snowflake, Postgres)—while keeping them retrievable for compliance and audits.',
    whyNeeded:
      'Retaining 10 years of closed Cases, logs, and audit trails in live sObjects bloats storage bills, slows reports, and increases backup/sandbox refresh windows.',
    businessUseCase:
      'A nightly Batch Apex job copies closed `Integration_Log__c` records older than 90 days into `Integration_Log_Archive__b` using `Database.insertImmediate()`, then deletes the hot sObject rows after verifying success.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define retention rules with Legal & Business',
        explanation:
          'Specify exact hot retention (e.g., 18 months), archive retention (e.g., 7 years), and permanent purge rules per object.',
      },
      {
        stepNumber: 2,
        title: 'Copy first, verify checksum, THEN delete',
        explanation:
          'Never delete source records until the archived copy is durably committed and row counts match.',
      },
      {
        stepNumber: 3,
        title: 'Design Big Object indexes around query patterns',
        explanation:
          'Big Objects support **Async SOQL** / indexed SOQL queries filtering strictly from left-to-right on the defined composite index fields.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Inserting Archive Rows Into a Big Object',
      source: `public with sharing class LogArchiveHelper {
    public static void archiveLogs(List<Integration_Log__c> oldLogs) {
        List<Integration_Log_Archive__b> rows = new List<Integration_Log_Archive__b>();
        for (Integration_Log__c log : oldLogs) {
            rows.add(new Integration_Log_Archive__b(
                Correlation_Id__c = log.Correlation_Id__c,
                Created_Timestamp__c = log.CreatedDate,
                Status_Code__c = log.Status_Code__c,
                Summary__c = log.Summary__c
            ));
        }
        // Big Objects require Database.insertImmediate (not standard insert DML)
        Database.insertImmediate(rows);
    }
}`,
    },
    realWorldApplication:
      'Expose archived external records seamlessly on Account pages via **Salesforce Connect / External Objects** only when users genuinely need live read access.',
    behindTheScenes:
      'Big Objects do not support triggers, Flows, sharing rules, or arbitrary `WHERE` clauses—they trade relational flexibility for predictable massive-scale storage (billions of records).',
    limitsAndSecurity:
      'Include GDPR/CCPA "Right to be Forgotten" deletion workflows in your archive design—archived PII must still be purgeable on verified privacy requests.',
    commonMistakes: [
      'Deleting hot records before verifying the archive write succeeded.',
      'Assuming standard SOQL `WHERE` filters work on unindexed Big Object fields.',
    ],
    bestPractices: [
      'Make archive jobs idempotent so re-running a failed batch never creates duplicate cold rows.',
      'Use standard `insertImmediate` error inspection and log failed archive keys.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Which DML method is required to insert records into a Salesforce Big Object (`__b`) from Apex?',
        answer:
          'Big Objects require `Database.insertImmediate()` (and `Database.deleteImmediate()` for deletion); standard `insert` / `update` / `delete` DML statements are not supported.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What limitations should you know before replacing a custom object with a Big Object?',
        answer:
          'Big Objects do not support Apex triggers, Flows, validation rules, page layouts, or arbitrary unindexed SOQL queries—you can only filter left-to-right across the defined composite index.',
      },
    ],
    handsOnExercise:
      'Define a 3-tier retention policy (Hot sObject, Warm Big Object/Warehouse, Cold Purge) for `Case`, `Integration_Log__c`, and `Audit_Trail__c`.',
    knowledgeCheck: {
      question: 'Which Salesforce feature is specifically engineered to store billions of immutable historical records inside the platform?',
      options: ['Custom Metadata Types', 'Salesforce Big Objects (__b)', 'Platform Cache', 'Custom Settings'],
      correctIndex: 1,
      explanation:
        'Salesforce Big Objects (`__b`) provide massive-scale, low-cost storage inside the platform for auditing, archiving, and historical datasets.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.bigobjects.meta/bigobjects/big_object.htm',
      ],
    },
  },
  {
    slug: 'salesforce-backup-recovery-dr',
    moduleNumber: 8,
    title: 'Salesforce Backup, Restore & Disaster Recovery',
    summary:
      'Protect against accidental deletes, bad integrations, and metadata regressions with defined RPO/RTO targets and tested restore playbooks.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      'Even though Salesforce runs highly redundant multi-tenant infrastructure, **customers own their data protection** against human errors, buggy scripts, and malicious deletes. Backup & DR planning balances **RPO** (maximum acceptable data loss in time) and **RTO** (maximum acceptable downtime to restore).',
    whyNeeded:
      'A single misconfigured Data Loader update or trigger bug can corrupt 200,000 Accounts in seconds. Without tested backups, recovery is slow, incomplete, or impossible.',
    businessUseCase:
      'A company combines **Git** (source of truth for metadata), **daily automated data backups** (Salesforce Backup or third-party SaaS like Own/Gearset), and **quarterly Sandbox restore drills** to achieve RPO ≤ 24h and RTO ≤ 4h.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Separate metadata backup from data backup',
        explanation:
          'Metadata lives in Git (version-controlled SFDX source). Data requires scheduled snapshots capturing records, relationships, Files/Attachments, and field history.',
      },
      {
        stepNumber: 2,
        title: 'Define realistic RPO and RTO per object tier',
        explanation:
          'Tier 1 (Account, Opportunity, Order, Case) needs shorter RPO/RTO than Tier 3 operational logs.',
      },
      {
        stepNumber: 3,
        title: 'Test restores regularly in a Sandbox',
        explanation:
          'An untested backup is a wish, not a recovery plan. Verify parent-child relationship preservation and automation bypass during restore.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'RPO vs RTO Quick Reference',
      source: `RPO (Recovery Point Objective) : How much DATA can we afford to lose? (e.g. 24h)
RTO (Recovery Time Objective)  : How FAST must we be back online?   (e.g. 4h)

Recovery Ladder (fastest -> heaviest):
1. Recycle Bin (15 days for soft-deleted records)
2. Targeted CSV/API re-import from latest backup (affected rows only)
3. Full object tree restore (parent -> child with automation disabled)`,
    },
    realWorldApplication:
      'The native **Weekly Export Service** is helpful for small orgs, but lacks automated relationship-aware restore—production orgs should invest in automated backup & restore tooling.',
    behindTheScenes:
      'Soft-deleted records remain in the Recycle Bin for **15 days** unless permanently purged via Hard Delete or emptied manually.',
    limitsAndSecurity:
      'Encrypt off-platform backup archives at rest, enforce MFA/SSO access on backup consoles, and keep backups immutable (write-once) to defend against ransomware.',
    commonMistakes: [
      'Confusing Salesforce’s platform availability (infrastructure HA) with customer-level accidental-delete backups.',
      'Restoring backup data without disabling triggers/email Flows, causing duplicate side effects.',
    ],
    bestPractices: [
      'Practice a targeted single-object restore in a Sandbox every quarter.',
      'Document escalation contacts and exact decision criteria for declaring a DR event.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Explain the difference between RPO and RTO in a Salesforce disaster recovery plan.',
        answer:
          'RPO (Recovery Point Objective) defines the maximum acceptable age of restored data (how much recent data loss is tolerable). RTO (Recovery Time Objective) defines the maximum acceptable elapsed time to restore service after an incident.',
      },
      {
        difficulty: 'BASIC',
        question: 'How long do soft-deleted records stay in the Salesforce Recycle Bin by default?',
        answer:
          'Soft-deleted records stay in the Recycle Bin for **15 days** before being permanently deleted (unless purged earlier with Hard Delete or manual emptying).',
      },
    ],
    handsOnExercise:
      'Draft a 1-page incident recovery checklist for recovering 5,000 accidentally overwritten Opportunity `StageName` values from yesterday’s backup.',
    knowledgeCheck: {
      question: 'Which metric measures the maximum acceptable *amount of data loss* measured in time during an incident?',
      options: ['RTO', 'RPO', 'SLA', 'MTBF'],
      correctIndex: 1,
      explanation:
        'RPO (Recovery Point Objective) measures the maximum acceptable time gap between the last valid backup and the incident (data loss window).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.admin_exportdata.htm&type=5',
      ],
    },
  },
  {
    slug: 'enterprise-data-architecture',
    moduleNumber: 8,
    title: 'Enterprise Data Architecture & MDM',
    summary:
      'Establish Systems of Record, Master Data Management (MDM), golden records, and cross-system data synchronization governance.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      '**Enterprise Data Architecture** defines where each core entity (Customer, Product, Order, Invoice) is mastered (**System of Record**), how conflicts are resolved (**Master Data Management / MDM**), and how clean **golden records** flow reliably across Salesforce, ERP, billing, and analytics platforms.',
    whyNeeded:
      'Without a single authoritative System of Record per entity, Salesforce, SAP, and Marketing Cloud overwrite each other’s changes in endless ping-pong sync loops.',
    businessUseCase:
      'An enterprise designates **ERP** as the System of Record for `CreditLimit` and `BillingAddress`, **Salesforce** as the master for `Opportunity` and `Case`, and uses an **MDM Golden Record** hub to distribute unique `Customer_Master_Id__c` keys everywhere.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Assign one System of Record per entity/field',
        explanation:
          'Document an ownership matrix (Entity × Field → Master System, Consumers, Sync Direction, Frequency).',
      },
      {
        stepNumber: 2,
        title: 'Standardize Golden Record IDs',
        explanation:
          'Store the MDM `Master_Customer_Id__c` as a Unique External ID in Salesforce so every connected system shares one unambiguous identity.',
      },
      {
        stepNumber: 3,
        title: 'Monitor reconciliation & prevent sync loops',
        explanation:
          'Tag automated integration updates (or compare timestamps/hashes) so bidirectional syncs never echo their own writes back to the origin system.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Sample System-of-Record Ownership Matrix',
      source: `Entity / Field Group     | System of Record | Sync to Salesforce
-------------------------|------------------|---------------------------
Customer Legal Name/Tax  | ERP / MDM Hub    | Read-only master sync
Opportunities & Pipeline | Salesforce       | Mastered in CRM -> BI
Orders & Invoices        | ERP              | Async sync (External ID)
Support Cases & SLAs     | Salesforce       | Mastered in CRM -> DW`,
    },
    realWorldApplication:
      'Enforce **field-level read-only permissions** in Salesforce for attributes mastered externally (like ERP credit limits) so reps know where authoritative edits must happen.',
    behindTheScenes:
      'Change Data Capture (CDC) combined with unique `LastModifiedBy` / origin flags lets downstream MDM hubs subscribe to CRM changes efficiently without polling.',
    limitsAndSecurity:
      'Centralize data classification (Public, Internal, Confidential, Restricted/PII) so encryption, masking in sandboxes, and retention rules propagate consistently across all systems.',
    commonMistakes: [
      'Enabling naive bidirectional sync on the same fields without conflict resolution or origin loop-prevention.',
      'Copying sensitive production PII unmasked into Developer/Partial Copy sandboxes.',
    ],
    bestPractices: [
      'Use Salesforce Data Mask (or scripted anonymization) for sandbox refreshes.',
      'Publish a living System-of-Record matrix reviewed by Enterprise Architecture.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'How do you prevent infinite echo loops in a bidirectional Salesforce ↔ ERP integration?',
        answer:
          'Use a dedicated Integration User (skip re-publishing events when `LastModifiedById` equals the Integration User), enforce single-writer ownership per field, and track source timestamps/hashes to ignore no-op updates.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is a "Golden Record" in Master Data Management (MDM)?',
        answer:
          'A Golden Record is the single, trusted, deduplicated, and authoritative version of a core business entity (such as a Customer or Product) reconciled from all contributing enterprise systems.',
      },
    ],
    handsOnExercise:
      'Build a System-of-Record matrix for a SaaS company using Salesforce, Stripe, NetSuite, and Snowflake covering Accounts, Contacts, Subscriptions, Invoices, and Cases.',
    knowledgeCheck: {
      question: 'Which practice best prevents Salesforce and an ERP from endlessly overwriting the same Account field?',
      options: [
        'Running sync jobs every 10 seconds',
        'Assigning a single System of Record per field and filtering out integration-user echo updates',
        'Disabling all External IDs',
        'Using Data Import Wizard manually',
      ],
      correctIndex: 1,
      explanation:
        'Single-writer ownership per field plus echo suppression (ignoring updates originated by the integration user) eliminates bidirectional sync loops.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.integration_patterns_and_practices.meta/integration_patterns_and_practices/integ_pat_batch_data_sync.htm',
      ],
    },
  },
];

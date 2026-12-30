import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 20 — Completes Module 9: Salesforce Architecture (12 / 12).
 * Covers multi-org strategy, integration architecture patterns, event-driven CDC,
 * scalability/Platform Cache, technical debt refactoring, and end-to-end solution design.
 */
export const BATCH_20_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'multi-org-strategy-governance',
    moduleNumber: 9,
    title: 'Single-Org vs Multi-Org Strategy',
    summary:
      'Evaluate business consolidation, regulatory data residency, org-limit isolation, and M&A trade-offs when choosing single-org vs. multi-org.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'A **Single-Org** strategy unites all business units and regions inside one Salesforce org for unified reporting and 360-degree customer visibility. A **Multi-Org** strategy operates multiple separate Salesforce orgs—chosen only when strict legal residency, security isolation, independent M&A autonomy, or org-level limits genuinely require separation.',
    whyNeeded:
      'Splitting orgs unnecessarily destroys cross-sell visibility and multiplies license, admin, integration, and CI/CD costs; forcing truly conflicting legal entities into one org creates compliance exposure and governance gridlock.',
    businessUseCase:
      'A multinational healthcare enterprise uses **two orgs** (EU & US) purely to satisfy strict regional patient-data residency laws, unified downstream inside a governed analytics warehouse with SSO.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Start with a Single-Org bias',
        explanation:
          'One org delivers native 360° Account reporting, shared global processes, lower total cost of ownership, and simpler integrations.',
      },
      {
        stepNumber: 2,
        title: 'Test real Multi-Org drivers objectively',
        explanation:
          'Valid drivers include: strict data-residency regulations, conflicting security/isolation mandates (defense/healthcare), autonomous M&A subsidiaries, or exhausted hard org limits.',
      },
      {
        stepNumber: 3,
        title: 'Plan identity, MDM & cross-org sync if Multi-Org',
        explanation:
          'Standardize SSO (Okta/Entra), a master `Customer_Master_Id__c`, shared Unlocked Packages for common capabilities, and an enterprise data warehouse for unified reporting.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Single-Org vs Multi-Org Trade-Off Summary',
      source: `Criterion                  | Single-Org              | Multi-Org
---------------------------|-------------------------|---------------------------
360° Customer Reporting    | Native & real-time      | Requires external BI/DW
Licensing & Admin Cost     | Lower (shared pool)     | Higher (duplicated stacks)
Data Residency / Isolation | Harder (same tenant)    | Strong physical separation
Release Velocity           | Needs strong governance | Independent per org`,
    },
    realWorldApplication:
      'Even in a Multi-Org landscape, share common core automation (logging, base trigger framework, security helpers) via versioned **Unlocked Packages** across orgs.',
    behindTheScenes:
      'Different business units inside a Single-Org can still enjoy strong operational isolation using Record Types, Lightning Apps, Role Hierarchies, Sharing Rules, and Restriction Rules.',
    limitsAndSecurity:
      'When deploying Multi-Org for regulatory compliance, verify that **backups, sandboxes, and middleware logs** also respect the same regional data residency boundaries.',
    commonMistakes: [
      'Splitting into separate orgs solely because two regional managers disagree on Page Layouts.',
      'Underestimating the ongoing cost of synchronizing Contacts, Products, and reporting across multiple orgs.',
    ],
    bestPractices: [
      'Document an explicit Architecture Decision Record (ADR) capturing why Multi-Org was chosen over Single-Org.',
      'Default to Single-Org unless legal, security, or extreme autonomy/limit constraints outweigh integration overhead.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'What are the strongest legitimate reasons to adopt a Multi-Org Salesforce strategy?',
        answer:
          'Strict legal/data-residency requirements, hard security isolation (e.g., government vs. commercial), completely autonomous business units or unintegrated M&A entities, and hitting irreconcilable hard org limits.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do companies still get unified executive reporting in a Multi-Org architecture?',
        answer:
          'By streaming standardized data from each org (via Bulk API/CDC/ETL) into a central enterprise data warehouse or analytics platform (Snowflake, BigQuery, CRM Analytics) keyed by shared MDM IDs.',
      },
    ],
    handsOnExercise:
      'Write a 1-page ADR comparing Single-Org vs. Multi-Org for a European bank that just acquired a smaller US fintech startup.',
    knowledgeCheck: {
      question: 'Which scenario is the WEAKEST justification for creating a separate Salesforce Production org?',
      options: [
        'Strict government data-residency laws',
        'Sales teams wanting different Opportunity page layouts',
        'Hard regulatory separation between two licensed financial entities',
        'Exceeding unresolvable hard org-level metadata limits',
      ],
      correctIndex: 1,
      explanation:
        'Different page layouts, processes, or branding are easily handled in a Single-Org using Record Types, Lightning Pages, and Apps—without paying the multi-org integration tax.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/decision-guides/multi-org-strategy',
      ],
    },
  },
  {
    slug: 'integration-architecture-patterns',
    moduleNumber: 9,
    title: 'Enterprise Integration Architecture Patterns',
    summary:
      'Master Salesforce’s 6 canonical integration patterns—Request-Reply, Fire-and-Forget, Batch Sync, Remote Call-In, UI Update, and Data Virtualization.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce publishes canonical **Integration Patterns** that map business needs cleanly to proven technical implementations: **Remote Process Invocation (Request-Reply)**, **Fire-and-Forget**, **Batch Data Synchronization**, **Remote Call-In**, **UI Update Based on Data Changes**, and **Data Virtualization (Salesforce Connect)**.',
    whyNeeded:
      'Naming the exact architectural pattern aligns developers, security teams, and stakeholders immediately on failure modes, latency expectations, and ownership.',
    businessUseCase:
      'Instead of replicating 50M immutable ERP invoice PDFs into Salesforce storage, an architect chooses **Data Virtualization** (`External Objects` over OData 4.0) so reps view live invoices on demand with zero CRM storage cost.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Identify timing, volume & data ownership',
        explanation:
          'Ask: Must data live physically inside Salesforce? Is the call synchronous or async? Who triggers it (user, schedule, or external system)?',
      },
      {
        stepNumber: 2,
        title: 'Select the canonical Salesforce pattern',
        explanation:
          'Immediate external answer → Request-Reply. Post-commit async → Fire-and-Forget (Platform Events/Queueable). Large periodic sync → Batch Data Sync (Bulk API 2.0). Live read-only external data → Data Virtualization (Salesforce Connect).',
      },
      {
        stepNumber: 3,
        title: 'Document explicit error & recovery contracts',
        explanation:
          'Every pattern must define timeout behavior, idempotency keys, retry/backoff, and alerting.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Canonical Integration Pattern Selector',
      source: `Pattern                              | Timing  | Best Salesforce Mechanism
-------------------------------------|---------|-----------------------------------
Request-Reply (Remote Invocation)    | Sync    | Apex Callout / External Services
Fire-and-Forget (Remote Invocation)  | Async   | Platform Events / Queueable
Batch Data Synchronization           | Async   | Bulk API 2.0 + External IDs
Remote Call-In                       | Sync    | REST/Composite/@RestResource API
UI Update on Data Changes            | Near-RT | Streaming / Pub/Sub / LWC empApi
Data Virtualization                  | On-Read | Salesforce Connect (External Obj)`,
    },
    realWorldApplication:
      'Combine **Data Virtualization** (for deep historical ERP lookups) with **summary fields** synced locally to Account (for native reporting and automation triggers).',
    behindTheScenes:
      'Note that Salesforce Connect (`External Objects`) relies on live OData/REST callouts during reads—so complex cross-object reports and high-frequency triggers on External Objects should be avoided.',
    limitsAndSecurity:
      'Apply **Named & External Credentials** to all outbound patterns and dedicated **Integration User** Permission Sets (least privilege) to all inbound Remote Call-In patterns.',
    commonMistakes: [
      'Copying huge read-only reference datasets into Salesforce storage instead of considering Data Virtualization.',
      'Using synchronous Request-Reply when Fire-and-Forget meets the business SLA.',
    ],
    bestPractices: [
      'Name the canonical pattern in every integration technical design document.',
      'Always define reconciliation frequency for Batch Data Sync and recovery replay strategy for event-driven flows.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'When should you recommend Data Virtualization (Salesforce Connect) over Batch Data Synchronization?',
        answer:
          'When users need **real-time read-only visibility** into very large external datasets (e.g., ERP invoices or shipment logs) without duplicating data into expensive Salesforce storage or running heavy sync jobs.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which canonical integration pattern fits pushing a Closed-Won Opportunity notification to an ERP without blocking the sales rep?',
        answer:
          'Remote Process Invocation — **Fire-and-Forget**, typically implemented with a Platform Event (`Publish After Commit`) or Queueable Apex.',
      },
    ],
    handsOnExercise:
      'Map 6 enterprise scenarios (live tax quote, nightly DW sync, ERP order intake, read-only legacy billing history, live Case dashboard update, Order webhook) to the 6 canonical patterns.',
    knowledgeCheck: {
      question: 'Which integration pattern lets Salesforce users view external ERP records on demand WITHOUT copying those records into Salesforce database storage?',
      options: [
        'Batch Data Synchronization',
        'Data Virtualization (Salesforce Connect / External Objects)',
        'Remote Call-In',
        'Bulk API 2.0 Ingest',
      ],
      correctIndex: 1,
      explanation:
        'Data Virtualization uses External Objects (via Salesforce Connect / OData) to query external systems live on demand while keeping the data outside Salesforce storage.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.integration_patterns_and_practices.meta/integration_patterns_and_practices/integ_pat_intro_overview.htm',
      ],
    },
  },
  {
    slug: 'event-driven-architecture-cdc',
    moduleNumber: 9,
    title: 'Event-Driven Architecture: Platform Events & CDC',
    summary:
      'Compare Platform Events vs. Change Data Capture (CDC), design reliable pub-sub topologies, and handle ordering & replay cleanly.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'An **Event-Driven Architecture (EDA)** reacts to domain changes asynchronously via immutable messages. Salesforce offers two core event streams: **Platform Events** (`__e`, explicit custom business payloads) and **Change Data Capture (CDC)** (automatic record-level change payloads for creates, updates, deletes, and undeletes).',
    whyNeeded:
      'Polling Salesforce every 5 minutes (`WHERE SystemModstamp > :lastRun`) wastes API quota and adds latency; CDC and Platform Events push real-time notifications only when changes actually occur.',
    businessUseCase:
      'A Snowflake analytics pipeline subscribes to **`AccountChangeEvent` (CDC)** to keep customer records fresh near-real-time without writing a single line of Apex trigger code, while checkout orchestration publishes custom **`Order_Placed__e`** Platform Events carrying cross-object DTO payloads.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose CDC vs. Platform Events accurately',
        explanation:
          'Need raw field-level record changes on an sObject (create/update/delete/undelete) with zero code? **CDC**. Need a custom business event payload decoupled from internal schema or carrying multiple objects/errors? **Platform Events**.',
      },
      {
        stepNumber: 2,
        title: 'Account for ordering & at-least-once semantics',
        explanation:
          'Persist `ReplayId` and handle duplicate or out-of-order updates by comparing `commitTimestamp` / `sequenceNumber` before overwriting target systems.',
      },
      {
        stepNumber: 3,
        title: 'Keep events focused & lean',
        explanation:
          'Include stable identifiers and changed state—avoid stuffing massive serialized JSON blobs into event fields.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Platform Events vs Change Data Capture (CDC)',
      source: `Dimension              | Platform Events (__e)         | Change Data Capture (CDC)
-----------------------|-------------------------------|-----------------------------
Payload                | Custom defined fields         | Standard sObject delta fields
Published by           | Explicit Apex / Flow / API    | Automatic on record DML
Best use case          | Domain events, error logging  | Cache/DW/ERP data replication
Zero-code setup?       | No (requires publisher logic) | Yes (enable per object)
Retention / Replay     | Up to 72 hours (Pub/Sub API)  | Up to 72 hours (Pub/Sub API)`,
    },
    realWorldApplication:
      'Use **Gap Events** handling in CDC subscribers: when Salesforce emits a `GAP_CREATE`/`GAP_UPDATE` or `OVERFLOW` event, trigger a targeted REST reconciliation fetch to stay 100% consistent.',
    behindTheScenes:
      'Both Platform Events and CDC run on Salesforce’s unified high-volume event bus and are consumed externally via the high-performance gRPC **Pub/Sub API**.',
    limitsAndSecurity:
      'Notice that **CDC respects object access**, but external subscribers receive **all changed fields** (not filtered by FLS on every user)—so scope subscriber Integration Users strictly.',
    commonMistakes: [
      'Writing custom Apex triggers just to broadcast raw record changes when declarative CDC already exists.',
      'Assuming external consumers are always online—forgetting to store `ReplayId` for crash recovery.',
    ],
    bestPractices: [
      'Use `PlatformEventSubscriberConfig` to customize batch size and running user for Apex event triggers when needed.',
      'Monitor event delivery usage proactively against daily org allocations.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'When should you choose Change Data Capture (CDC) over custom Platform Events?',
        answer:
          'Choose CDC when external systems need near-real-time synchronization of raw sObject record changes (create, update, delete, undelete) with zero custom Apex publisher code. Choose Platform Events for meaningful domain events (`Order_Approved__e`), custom cross-object payloads, or error logging.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How long are high-volume Platform Events and CDC messages retained on the Salesforce event bus for replay?',
        answer:
          'Up to **72 hours**, allowing disconnected subscribers to resume cleanly from their last persisted `ReplayId`.',
      },
    ],
    handsOnExercise:
      'Compare CDC vs. Platform Events for 3 scenarios: replicating `Contact` updates to a data lake, notifying warehouse fulfillment when an `Order` passes fraud check, and capturing rolled-back Apex errors.',
    knowledgeCheck: {
      question: 'Which event mechanism automatically emits record change notifications for creates, updates, deletes, and undeletes with NO Apex publisher code?',
      options: ['Apex Trigger', 'Change Data Capture (CDC)', 'Future Method', 'Batch Apex'],
      correctIndex: 1,
      explanation:
        'Change Data Capture (CDC) is enabled declaratively per object and automatically publishes change events whenever records are created, updated, deleted, or undeleted.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.change_data_capture.meta/change_data_capture/cdc_intro.htm',
      ],
    },
  },
  {
    slug: 'scalability-performance-caching',
    moduleNumber: 9,
    title: 'Scalability, Performance & Platform Cache',
    summary:
      'Eliminate repetitive compute and SOQL latency using Platform Cache (Org & Session partitions), LDS caching, and asynchronous offloading.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'Scaling Salesforce requires minimizing work per request across database, CPU, and network tiers. **Platform Cache** stores frequently read, rarely changing data in distributed memory across transactions—via **Org Cache** (shared across users) and **Session Cache** (scoped to one user’s session).',
    whyNeeded:
      'Repeatedly querying static pricing tables, calling an OAuth token endpoint on every transaction, or recomputing complex product catalogs slows UI pages and wastes governor limits.',
    businessUseCase:
      'A high-traffic dealer portal caches the regional pricing matrix in **Org Cache** (TTL 1 hour) using a `CacheBuilder` class—slashing page load time from 1,400 ms to 120 ms and saving thousands of SOQL queries per hour.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Profile bottlenecks before optimizing',
        explanation:
          'Measure actual SOQL Query Plans, Apex CPU time, LWC wire waterfalls, and external callout latency first.',
      },
      {
        stepNumber: 2,
        title: 'Pick the right cache layer',
        explanation:
          'Browser/UI record caching → **LDS / `@wire(cacheable=true)`**. User-specific ephemeral state → **Session Cache**. Shared org-wide read-heavy reference data → **Org Cache**.',
      },
      {
        stepNumber: 3,
        title: 'Always design for cache misses!',
        explanation:
          'Platform Cache is **volatile** (entries can be evicted early for memory pressure). Implement `Cache.CacheBuilder` so misses transparently recompute and repopulate.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Safe Org Cache Pattern With Cache.CacheBuilder',
      source: `public with sharing class RegionConfigCache implements Cache.CacheBuilder {
    public Object doLoad(String regionKey) {
        // Executed ONLY on a cache miss!
        return [
            SELECT Region_Code__c, Currency__c, Tax_Rate__c
            FROM Region_Config__mdt
            WHERE Region_Code__c = :regionKey
            LIMIT 1
        ];
    }

    public static Region_Config__mdt getRegion(String regionKey) {
        return (Region_Config__mdt) Cache.Org.get(RegionConfigCache.class, regionKey);
    }
}`,
    },
    realWorldApplication:
      'For **static** configuration like `Custom Metadata Types`, Salesforce already caches `getAll()` / `getInstance()` in memory with zero SOQL cost—save Platform Cache for computed or external data!',
    behindTheScenes:
      'Platform Cache reads/writes avoid database locks and SOQL limits completely, delivering low-millisecond access across all app servers serving your org.',
    limitsAndSecurity:
      'Never store sensitive PII or secrets in **Org Cache**—any Apex class with access to the partition can read Org Cache values across users. Handle cache misses safely.',
    commonMistakes: [
      'Treating Platform Cache as durable permanent storage (entries can be evicted at any time).',
      'Caching user-specific private records inside **Org Cache** and leaking them to unauthorized users.',
    ],
    bestPractices: [
      'Always use `Cache.CacheBuilder` so cache-miss handling lives cleanly in one place.',
      'Set explicit TTL values and clear keys on relevant admin updates.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'What is the difference between Platform Cache Org Cache and Session Cache?',
        answer:
          'Org Cache stores shared data accessible to all users across the org (ideal for non-sensitive reference catalogs or computed pricing). Session Cache stores ephemeral data tied strictly to a single user’s active session.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must code using Platform Cache always handle cache misses gracefully?',
        answer:
          'Platform Cache is an in-memory volatile cache: entries expire based on TTL or can be evicted early under memory pressure. Using `Cache.CacheBuilder` guarantees automatic fallback loading on a miss.',
      },
    ],
    handsOnExercise:
      'Identify 2 datasets suited for `Custom Metadata getAll()`, 1 dataset suited for `Org Cache`, and 1 dataset suited for `Session Cache` in an e-commerce app.',
    knowledgeCheck: {
      question: 'Which caching mechanism is BEST for sharing computed, non-sensitive regional pricing rules across all users in a Salesforce org?',
      options: [
        'Platform Cache — Session Cache',
        'Platform Cache — Org Cache',
        'Local variable inside a Trigger',
        'Hardcoded JSON in a Long Text field',
      ],
      correctIndex: 1,
      explanation:
        'Org Cache is designed for non-sensitive, frequently read data shared across all users and transactions inside the org.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_cache_namespace_overview.htm',
      ],
    },
  },
  {
    slug: 'technical-debt-refactoring',
    moduleNumber: 9,
    title: 'Managing Technical Debt & Legacy Automation',
    summary:
      'Safely retire Workflow Rules, Process Builders, and monolithic Apex triggers using characterization tests, strangler patterns, and debt budgets.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      '**Technical debt** is the compounding cost of shortcuts, legacy tools (Workflow Rules, Process Builder, Aura), dead fields, and untested Apex that slow down every future feature. Effective teams repay debt incrementally using **characterization tests**, the **Strangler Fig pattern**, and **automation consolidation**.',
    whyNeeded:
      'Salesforce has announced retirement paths for legacy Workflow Rules and Process Builder. Orgs mixing 4 automation tools on `Opportunity` experience unpredictable execution order, slow saves, and constant production regressions.',
    businessUseCase:
      'Rather than freezing feature delivery for 6 months to rewrite a 10-year-old `Case` org, a team uses the **Strangler Fig** pattern: adding characterization tests first, migrating one Process Builder node at a time into a single optimized Record-Triggered Flow, and verifying parity after each release.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Inventory and prioritize by risk & churn',
        explanation:
          'Target high-churn, bug-prone objects first (typically `Account`, `Opportunity`, `Case`)—ignore rarely touched legacy objects until needed.',
      },
      {
        stepNumber: 2,
        title: 'Write characterization tests BEFORE refactoring',
        explanation:
          'Lock down current observable behavior with automated Apex/Flow tests so you immediately detect accidental regressions during cleanup.',
      },
      {
        stepNumber: 3,
        title: 'Consolidate & deactivate safely',
        explanation:
          'Migrate one business rule at a time to Before-Save Flow / After-Save Flow / Trigger Handler, deactivate the old Process Builder rule (do not delete immediately), and remove after one clean release cycle.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Safe Legacy Automation Consolidation Checklist',
      source: `1. Document every active Workflow Rule, Process Builder, Flow & Trigger on the object
2. Add automated tests pinning current outputs for happy + edge cases
3. Migrate same-record updates -> Before-Save Record-Triggered Flow (fastest!)
4. Migrate complex bulk / cross-object logic -> Trigger Handler OR After-Save Flow
5. Deactivate legacy rule (keep backup in Git), monitor logs for 1 release cycle
6. Delete retired metadata cleanly in the follow-up release`,
    },
    realWorldApplication:
      'Use **Salesforce Optimizer**, **PMD / Code Analyzer**, and **Metadata Dependency API** to find unused fields, dead Apex classes, and high-complexity methods objectively.',
    behindTheScenes:
      'Remember **Before-Save Record-Triggered Flows** run without firing an extra DML save cycle—making them significantly faster than legacy Process Builder updates.',
    limitsAndSecurity:
      'Keep legacy metadata removal clean: check **profiles, permission sets, reports, email templates, and external integrations** for field references before deleting deprecated fields.',
    commonMistakes: [
      'Attempting a risky "big bang" rewrite of the entire org while halting business delivery.',
      'Deleting deprecated Process Builders or fields immediately without a deactivation soak period.',
    ],
    bestPractices: [
      'Reserve 15–20% of sprint capacity for targeted debt reduction alongside feature work.',
      'Track concrete metrics: save latency, failing tests, automation count per object, and code-analyzer findings.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the safest strategy for migrating legacy Process Builders and Workflow Rules to Flow Builder on a critical `Opportunity` object?',
        answer:
          'Write automated characterization tests first to capture existing behavior, consolidate rules incrementally using the Strangler Fig pattern (preferring Before-Save Flows for same-record updates), deactivate legacy versions for a soak period, verify parity in production, and delete them afterward.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why should you write tests *before* refactoring legacy Apex code?',
        answer:
          'Tests act as a safety net verifying that refactored code preserves existing business behavior without introducing silent regressions.',
      },
    ],
    handsOnExercise:
      'Plan a 3-sprint migration for an `Account` object that currently has 6 Workflow Rules, 2 Process Builders, and 3 separate Apex Triggers.',
    knowledgeCheck: {
      question: 'Which approach minimizes risk when modernizing legacy automation on a mission-critical production object?',
      options: [
        'Deleting everything in one weekend deployment without tests',
        'Adding characterization tests, migrating incrementally, and deactivating legacy rules during a soak period',
        'Adding a fourth Apex trigger to override the old ones',
        'Disabling all validation rules permanently',
      ],
      correctIndex: 1,
      explanation:
        'Incremental migration backed by characterization tests and a deactivation soak period prevents production regressions while keeping rollback trivial.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_migrate_to_flow.htm&type=5',
      ],
    },
  },
  {
    slug: 'end-to-end-solution-design',
    moduleNumber: 9,
    title: 'End-to-End Salesforce Solution Design',
    summary:
      'Synthesize requirements, data model, security, automation, integration, LDV, and DevOps into a defensible enterprise architecture.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      '**End-to-end solution design** brings every discipline together into one cohesive blueprint: **Functional & Non-Functional Requirements**, **Data Model & LDV**, **Security & Sharing**, **Automation (Flow vs. Apex)**, **Integrations & Error Handling**, **UX (LWC)**, and **DevOps / Release Governance**.',
    whyNeeded:
      'Real projects and architect interviews never test one feature in isolation—they evaluate how choices in data modeling ripple directly into sharing rules, query selectivity, trigger complexity, and integration reliability.',
    businessUseCase:
      'Designing a global B2B Warranty & Service platform for 5,000 agents, 2M Assets, and ERP claim payouts requires trading off standard `Case`/`Asset` reuse, Private OWD + Criteria Sharing, Queueable ERP payout retries, and Big Object claim audit archiving.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Capture NFRs, volumes & personas FIRST',
        explanation:
          'Quantify users, peak concurrency, record counts over 5 years, compliance needs (GDPR/HIPAA/SOC2), and integration SLAs before picking objects or tools.',
      },
      {
        stepNumber: 2,
        title: 'Design Data Model + Security layers together',
        explanation:
          'Choose standard objects where they fit, set OWD deliberately (least privilege), avoid skew, and separate CRUD, FLS, and Record-Level Sharing explicitly.',
      },
      {
        stepNumber: 3,
        title: 'Map Automation, Integration & Risks',
        explanation:
          'Justify every Flow vs. Apex decision, pick canonical integration patterns with idempotency/retries, plan LDV archiving, and record open risks/ADRs.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Architect Blueprint Checklist (7 Core Pillars)',
      source: `1. Actors & NFRs   : Personas, licenses, 5-year volumes, SLAs, compliance
2. Data Model      : Standard vs custom objects, ERD, External IDs, skew check
3. Security        : OWD, Role Hierarchy, Sharing Rules, CRUD/FLS Permission Sets
4. UX & Automation : Lightning Pages, LWC vs Flow, Trigger Framework, Async jobs
5. Integration     : Canonical patterns, OAuth/External Creds, retries, dead-letter
6. LDV & Data      : Indexing, archiving policy, Backup/Restore (RPO / RTO)
7. DevOps          : Git branching, Unlocked Packages, CI/CD, monitoring & alerts`,
    },
    realWorldApplication:
      'Always capture **trade-offs and assumptions** explicitly in every design review—great architects clearly state *why* they rejected Alternative B, not just what they picked.',
    behindTheScenes:
      'Every architecture decision connects: changing a Lookup to Master-Detail automatically changes ownership, sharing (`Controlled by Parent`), cascade delete, Roll-Up Summary availability, and parent lock propagation!',
    limitsAndSecurity:
      'Validate peak-day limits end-to-end (API calls, Platform Event delivery, Async Apex jobs, storage growth) and verify every user persona gets strictly least-privilege access.',
    commonMistakes: [
      'Jumping straight into Apex/LWC coding before quantifying record volumes, sharing rules, or integration SLAs.',
      'Treating security, error handling, and data archiving as "Phase 2" afterthoughts.',
    ],
    bestPractices: [
      'Present a clear system-context diagram + ERD + key Architecture Decision Records (ADRs).',
      'Always validate declarative-first, code-when-justified choices transparently.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'In a Salesforce architect design review, what non-functional requirements should you clarify before drawing the data model?',
        answer:
          'Clarify user counts and license types, expected 3–5 year record volumes and peak concurrency, data privacy/residency regulations, integration latency/SLA expectations, RPO/RTO backup targets, and mobile/offline requirements.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Explain how choosing Master-Detail instead of Lookup impacts security, data integrity, and performance.',
        answer:
          'Master-Detail ties child security and ownership to the parent (`Controlled by Parent`), enables Roll-Up Summaries, enforces cascade deletion, and propagates DML locks upward to the parent record—increasing `UNABLE_TO_LOCK_ROW` risk under skew.',
      },
    ],
    handsOnExercise:
      'Draft a 1-page architecture blueprint using the 7-pillar checklist for an Order-to-Cash system handling 50,000 Orders/month integrated with an external ERP.',
    knowledgeCheck: {
      question: 'Which cross-cutting consequence occurs immediately when you choose a Master-Detail relationship over a Lookup?',
      options: [
        'Child records gain their own independent OwnerId field',
        'Child access follows Controlled by Parent, cascade delete applies, and parent lock contention increases',
        'External IDs become disabled automatically',
        'SOQL parent-child queries stop working',
      ],
      correctIndex: 1,
      explanation:
        'Master-Detail tightly binds child ownership/sharing, deletion lifecycle, Roll-Up Summaries, and DML locking behavior to the parent record.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/design',
      ],
    },
  },
];

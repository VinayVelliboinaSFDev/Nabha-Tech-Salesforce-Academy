import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 22 — Completes Module 10 (12 / 12) and the ENTIRE 120-lesson Master Curriculum!
 * Milestone: 10 / 10 Modules COMPLETE, 120 / 120 lessons (100.0%).
 */
export const BATCH_22_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'code-quality-pmd-analyzer',
    moduleNumber: 10,
    title: 'Static Analysis with PMD & Code Analyzer',
    summary:
      'Catch SOQL-in-loops, missing CRUD/FLS checks, empty catch blocks, and security flaws automatically before code review using Salesforce Code Analyzer.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      '**Static code analysis** inspects Apex, LWC, Aura, and Flow metadata *without executing it* to catch bugs, performance smells, and security vulnerabilities early. **Salesforce Code Analyzer** bundles engines like **PMD**, **ESLint**, **RetireJS**, and **Graph Engine** (deep data-flow CRUD/FLS analysis) behind one CLI plugin.',
    whyNeeded:
      'Manual code reviews miss subtle SOQL injection vectors, forgotten `stripInaccessible()` calls, and cyclomatic complexity creep when PRs get busy.',
    businessUseCase:
      'A CI gate blocks PR merges on any **Severity 1** violation (SOQL injection, missing CRUD/FLS check, DML inside loops) while reporting lower-severity style hints as warnings.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run Code Analyzer locally & in CI',
        explanation:
          'Scan only changed files on PRs for speed, and run full-repo scans nightly on `main`.',
      },
      {
        stepNumber: 2,
        title: 'Use Graph Engine for security data-flow checks',
        explanation:
          'Unlike simple line-by-line regex rules, Salesforce Graph Engine traces paths from controller entry points through services to verify CRUD/FLS enforcement end-to-end.',
      },
      {
        stepNumber: 3,
        title: 'Tune rulesets thoughtfully',
        explanation:
          'Commit a custom `pmd-ruleset.xml` tuned to your team’s conventions so developers trust alerts instead of silencing them blindly.',
      },
    ],
    codeExample: {
      language: 'bash',
      title: 'Running Salesforce Code Analyzer on Apex & LWC',
      source: `# Scan modified Apex and LWC files with PMD & ESLint engines
sf scanner run --target "force-app/main/default/classes,force-app/main/default/lwc" \\
  --engine "pmd,eslint" \\
  --severity-threshold 2 \\
  --format table`,
    },
    realWorldApplication:
      'AppExchange **Security Review** expects clean PMD + Graph Engine results—running Code Analyzer on every PR prevents costly multi-week review rejections.',
    behindTheScenes:
      'PMD parses Apex into an Abstract Syntax Tree (AST) so it can detect structural issues like `SELECT` inside `for` loops, unused variables, and missing `with sharing` accurately.',
    limitsAndSecurity:
      'Suppress individual false positives narrowly using `// NOPMD` or `@SuppressWarnings` with a brief justification comment—never disable an entire security rule globally.',
    commonMistakes: [
      'Turning on 200 noisy style rules on day one, causing developers to ignore critical security findings.',
      'Fixing PMD warnings mechanically without understanding *why* the rule exists (e.g., silencing missing FLS checks).',
    ],
    bestPractices: [
      'Block merges on High/Critical security and bulkification rules (`ApexSOQLInjection`, `ApexCRUDViolation`, `OperationWithLimitsInLoop`).',
      'Track declining technical debt trend counts across sprints.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What kinds of Salesforce issues do PMD and Graph Engine catch automatically before runtime?',
        answer:
          'PMD catches structural defects like SOQL/DML inside loops, SOQL injection, missing sharing declarations, empty catch blocks, and high complexity. Graph Engine performs inter-procedural path analysis to catch missing CRUD/FLS enforcement across multi-class call chains.',
      },
      {
        difficulty: 'BASIC',
        question: 'Should you suppress a failing `ApexCRUDViolation` warning with `NOPMD` without review?',
        answer:
          'No—only suppress a rule if it is a verified false positive or intentional documented system-mode flow, and always add a concise comment explaining why.',
      },
    ],
    handsOnExercise:
      'Write a short snippet containing 3 classic smells (SOQL in loop, dynamic SOQL string concatenation, empty `catch` block) and list the exact PMD rules that flag each.',
    knowledgeCheck: {
      question: 'Which static analysis rule catches the classic bulkification bug of running a query inside a `for` loop?',
      options: [
        'OperationWithLimitsInLoop',
        'MissingDocComment',
        'UnusedLocalVariable',
        'TooManyMethods',
      ],
      correctIndex: 0,
      explanation:
        'PMD’s `OperationWithLimitsInLoop` flags SOQL, SOSL, DML, and callout invocations placed inside loops that risk governor-limit exhaustion.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/salesforce-code-analyzer/overview',
      ],
    },
  },
  {
    slug: 'release-management-hotfixes',
    moduleNumber: 10,
    title: 'Release Management, Windows & Rollbacks',
    summary:
      'Execute low-stress Production releases using go/no-go checklists, Quick Deploy, smoke tests, feature flags, and hotfix workflows.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Release management** coordinates how validated software enters Production safely: defining **maintenance windows**, **go/no-go criteria**, **manual pre/post-deploy steps**, **post-release smoke tests**, **feature flags** (kill switches), and **rollback / hotfix procedures**.',
    whyNeeded:
      'Even perfectly tested code can encounter unexpected Production data skew, integration timeouts, or user permission gaps during cutover.',
    businessUseCase:
      'A high-volume retail org ships a new Pricing Engine **turned OFF behind a Custom Metadata feature flag**, runs smoke tests, enables it for 1 pilot region first, and can instantly roll back behavior in 5 seconds without redeploying code.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run a structured Go / No-Go review',
        explanation:
          'Confirm UAT sign-off, green validation deploy, backups verified, manual steps assigned, communication sent, and rollback owner on call.',
      },
      {
        stepNumber: 2,
        title: 'Deploy safely & execute smoke tests',
        explanation:
          'Promote using Quick Deploy during a low-traffic window, complete post-deploy config/Permission Sets, and run critical end-to-end smoke checks with real personas.',
      },
      {
        stepNumber: 3,
        title: 'Decouple deployment from release with Feature Flags',
        explanation:
          'Wrap risky new behavior behind a `Feature_Flag__mdt` or Custom Permission toggle so you can disable it immediately without a risky rollback deploy.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Zero-Redeploy Feature Flag Kill Switch',
      source: `public with sharing class FeatureFlags {
    public static Boolean isEnabled(String developerName) {
        Feature_Flag__mdt flag = Feature_Flag__mdt.getInstance(developerName);
        return flag != null && flag.Enabled__c;
    }
}

// Usage in service code:
if (FeatureFlags.isEnabled('New_Pricing_Engine')) {
    NewPricingService.calculate(orders);
} else {
    LegacyPricingService.calculate(orders);
}`,
    },
    realWorldApplication:
      'Always **back-port emergency hotfixes** immediately into `main` (and open lower sandboxes) so the next planned release does not silently overwrite the fix!',
    behindTheScenes:
      'Note that Salesforce metadata deployments cannot always be "simply undone" if destructive schema changes dropped data—which is why additive (expand-and-contract) migrations are far safer.',
    limitsAndSecurity:
      'Remember **Expand-and-Contract** for breaking schema changes: 1) add new field, 2) migrate data & dual-write, 3) switch readers, 4) remove old field in a *later* release.',
    commonMistakes: [
      'Shipping a risky Friday evening Production release with no rollback owner or smoke test plan.',
      'Forgetting to back-port a Production hotfix into Git `main`.',
    ],
    bestPractices: [
      'Use `Feature_Flag__mdt` toggles for major behavioral changes.',
      'Keep Production release runbooks version-controlled next to code.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'How do Feature Flags reduce risk during major Salesforce Production releases?',
        answer:
          'Feature flags (via Custom Metadata Types or Custom Permissions) decouple code deployment from user rollout—letting teams deploy safely during off-hours, pilot with a subset of users, and instantly turn off a faulty feature without an emergency rollback deployment.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the "Expand-and-Contract" pattern for zero-downtime schema changes?',
        answer:
          'Instead of renaming/deleting a field in one release (breaking integrations or inflight users), release 1 adds the new field and copies/dual-writes data, and release 2 removes the deprecated field only after all consumers switch over.',
      },
    ],
    handsOnExercise:
      'Write a concise 10-point Production Go/No-Go + Rollback checklist covering UAT, Quick Deploy, backups, FLS, smoke tests, and hotfix back-porting.',
    knowledgeCheck: {
      question: 'Which approach lets a Salesforce team disable a broken newly launched pricing flow within seconds without redeploying Apex?',
      options: [
        'Deleting the entire class in Production',
        'Toggling a Custom Metadata Feature Flag kill switch off',
        'Refreshing Production from Sandbox',
        'Clearing the Recycle Bin',
      ],
      correctIndex: 1,
      explanation:
        'A Custom Metadata Feature Flag lets admins switch code paths cleanly back to the legacy implementation immediately with zero redeployment wait.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/decision-guides/release-management',
      ],
    },
  },
  {
    slug: 'monitoring-debugging-event-logs',
    moduleNumber: 10,
    title: 'Production Monitoring, Debug Logs & Observability',
    summary:
      'Troubleshoot live org issues systematically using Debug Logs, Apex Jobs, Failed Flow Interviews, Integration Logs, and Event Monitoring.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Observability** gives teams real-time visibility into Production health *before* users submit support tickets—combining **Trace Flags / Debug Logs**, **Apex Jobs (`AsyncApexJob`)**, **Failed Flow Interviews**, structured **Application/Integration Logs** (`Publish Immediately`), and **Salesforce Event Monitoring**.',
    whyNeeded:
      'Debug Logs are capped at 20 MB and only record *after* you turn on a Trace Flag for a specific user—meaning intermittent Production failures vanish without persistent structured logging and monitoring.',
    businessUseCase:
      'An ops dashboard tracks daily `Error_Log__c` counts grouped by class, failed `AsyncApexJob` rows, API quota usage (`Limits`), and stalled integration dead-letter queues, firing Slack/email alerts before thresholds breach.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Diagnose active issues with built-in monitors',
        explanation:
          'Check **Apex Jobs** for failed Batch/Queueable/Scheduled jobs, **Paused and Failed Flow Interviews** for Flow faults, and **Setup Audit Trail** for recent config changes.',
      },
      {
        stepNumber: 2,
        title: 'Capture persistent structured logs via Platform Events',
        explanation:
          'Publish `Error_Log__e` (`Publish Immediately`) carrying correlation ID, class/method, error type, and sanitized context so errors survive rollbacks.',
      },
      {
        stepNumber: 3,
        title: 'Leverage Event Monitoring for security & performance',
        explanation:
          'Track slow Lightning pages, API latency, abnormal bulk data exports, and failed login spikes using **EventLogFile** (where licensed with Shield/Event Monitoring).',
      },
    ],
    codeExample: {
      language: 'soql',
      title: 'Quick Operational Health Queries for Production Support',
      source: `-- Failed async jobs in the last 24 hours
SELECT Id, JobType, ApexClass.Name, Status, NumberOfErrors, ExtendedStatus
FROM AsyncApexJob
WHERE Status = 'Failed'
  AND CreatedDate = LAST_N_DAYS:1
ORDER BY CreatedDate DESC
LIMIT 25`,
    },
    realWorldApplication:
      'Set up **Setup Audit Trail** checks first during any sudden Production incident ("what changed 20 minutes before errors started?").',
    behindTheScenes:
      'Salesforce caps total stored Debug Logs per org (e.g., 1,000 MB)—always set short Trace Flag expiration windows and lower unrelated log categories (`SYSTEM=WARN`, `APEX_CODE=DEBUG`) so logs do not truncate at 20 MB.',
    limitsAndSecurity:
      'Never log raw passwords, OAuth tokens, credit card numbers, or unmasked PII into `System.debug()` or custom `Error_Log__c` objects.',
    commonMistakes: [
      'Leaving `FINEST` Trace Flags running in Production across dozens of users (fills log storage rapidly and adds overhead).',
      'Relying only on `System.debug()` with zero persistent error logging object.',
    ],
    bestPractices: [
      'Include a `Correlation_Id__c` linking UI actions, Apex transactions, Platform Events, and external middleware logs.',
      'Monitor daily API usage, async job failure rate, and storage utilization proactively.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Why is `System.debug()` alone insufficient for monitoring Production Apex errors?',
        answer:
          '`System.debug()` output is discarded unless a Trace Flag is actively enabled for that user before the error occurs, and individual logs truncate at 20 MB. Production apps need persistent structured error logging (e.g., via `Publish Immediately` Platform Events).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which native Salesforce log should you inspect first if Production behavior suddenly changed with no code deployment?',
        answer:
          'Check the **Setup Audit Trail** to see recent declarative admin changes (flows activated, validation rules edited, permissions altered, or settings toggled).',
      },
    ],
    handsOnExercise:
      'Design a lightweight `Observability Dashboard` spec listing 5 operational KPIs (API %, failed AsyncApexJobs, error logs by module, Flow faults, storage %) and alert thresholds.',
    knowledgeCheck: {
      question: 'Which Salesforce feature tracks recent administrative configuration changes (who edited a Flow, Profile, or Setting and when)?',
      options: ['Recycle Bin', 'Setup Audit Trail', 'Schema Builder', 'Debug Log'],
      correctIndex: 1,
      explanation:
        'Setup Audit Trail logs administrative setup changes across the org for the past 180 days, making it the first stop when diagnosing unexpected config regressions.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.code_add_users_debug_log.htm&type=5',
      ],
    },
  },
  {
    slug: 'advanced-platform-features-cmdt',
    moduleNumber: 10,
    title: 'Custom Metadata, Platform Cache & Big Objects',
    summary:
      'Pick the right specialized Salesforce storage tool—Custom Metadata Types, Custom Settings, Platform Cache, Big Objects, or External Objects.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'Beyond standard/custom sObjects, Salesforce provides specialized storage primitives: **Custom Metadata Types (`__mdt`)** (deployable app config), **Custom Settings (`__c`)** (org/user/profile runtime data), **Platform Cache** (volatile high-speed RAM), **Big Objects (`__b`)** (billions of cold rows), and **External Objects (`__x`)** (live virtualized external data).',
    whyNeeded:
      'Storing feature flags in normal custom objects breaks deployments (records don’t deploy automatically); storing 100M audit logs in normal custom objects explodes storage bills and stalls queries.',
    businessUseCase:
      'A mature platform uses **`__mdt`** for routing rules & feature flags, **Hierarchy Custom Settings** for quick per-user bypass switches, **Org Cache** for computed pricing matrices, **`__b`** for 7-year audit archives, and **`__x`** for live ERP invoice history.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Store deployable configuration in Custom Metadata (`__mdt`)',
        explanation:
          'Unlike Custom Settings, both the *definition and the records* of `__mdt` deploy via Git/CI/CD and are accessible via zero-SOQL `getAll()` / `getInstance()` methods!',
      },
      {
        stepNumber: 2,
        title: 'Use Hierarchy Custom Settings only for per-user overrides',
        explanation:
          'Use Hierarchy Custom Settings when you specifically need Profile/User-level runtime overrides editable without metadata deployments (like temporary admin bypasses).',
      },
      {
        stepNumber: 3,
        title: 'Match scale & durability to Cache vs. Big vs. External Objects',
        explanation:
          'Volatile RAM speed → Platform Cache. Billions of cold historical rows in Salesforce → Big Objects. Live read-only external data → External Objects.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Specialized Storage Selection Matrix',
      source: `Tool                  | Deploys Records? | Durable? | Best Use Case
----------------------|------------------|----------|--------------------------------
Custom Metadata __mdt | YES (Git/CI-CD)  | Yes      | Config, routing, feature flags
Custom Settings __c   | No (Data only)   | Yes      | Hierarchy User/Profile overrides
Platform Cache        | N/A              | No (RAM) | Expensive computed reads
Big Objects __b       | Schema only      | Yes      | Billions of archive/audit rows
External Objects __x  | Schema only      | External | Live virtualized ERP lookups`,
    },
    realWorldApplication:
      'Always prefer **Custom Metadata Types** over List Custom Settings for new application configuration—they deploy cleanly through CI/CD and avoid post-deploy CSV scripts.',
    behindTheScenes:
      'Calling `My_Config__mdt.getAll()` reads directly from Salesforce’s cached metadata layer without counting toward your **100/200 SOQL query limit**.',
    limitsAndSecurity:
      'Never store **secrets, passwords, or private API keys** in Custom Metadata Types or unencrypted Custom Settings—use **External Credentials** instead.',
    commonMistakes: [
      'Using List Custom Settings for new config that must be replicated manually into every Sandbox and Production org.',
      'Putting live mutable customer transactions inside Custom Metadata Types.',
    ],
    bestPractices: [
      'Prefer `My_Config__mdt.getAll()` / `getInstance()` over SOQL queries for config reads.',
      'Never store credentials in `__mdt` (they are readable in source control).',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'What is the biggest deployment advantage of Custom Metadata Types (`__mdt`) over List Custom Settings?',
        answer:
          'Custom Metadata Type **records themselves are metadata** and deploy cleanly through Git, Change Sets, and CI/CD packages across environments. List Custom Setting records are data that must be manually loaded or scripted into every target org.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'When might you still choose a **Hierarchy** Custom Setting over Custom Metadata Types?',
        answer:
          'When you need native three-tier **Org → Profile → User** fallback overrides that administrators toggle quickly at runtime as data (without running a metadata deployment).',
      },
    ],
    handsOnExercise:
      'Assign each of 5 needs (country tax table, temporary admin bypass toggle, computed product tree cache, 500M login audit rows, live SAP shipment lookup) to the optimal specialized Salesforce feature.',
    knowledgeCheck: {
      question: 'Which feature stores deployable configuration records that move through Git/CI-CD and can be read via `getAll()` without consuming SOQL limits?',
      options: ['Custom Metadata Types (__mdt)', 'Big Objects (__b)', 'List Custom Settings', 'Standard sObjects'],
      correctIndex: 0,
      explanation:
        'Custom Metadata Types (`__mdt`) deploy both schema and records through metadata tooling and expose cached `getAll()` / `getInstance()` methods with zero SOQL usage.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_methods_system_custom_metadata_types.htm',
      ],
    },
  },
  {
    slug: 'salesforce-ai-agentforce-basics',
    moduleNumber: 10,
    title: 'Salesforce AI, Prompt Builder & Agentforce Basics',
    summary:
      'Understand Agentforce architecture—Topics, Instructions, Actions (Flow/Apex/Prompt), Trust Layer grounding, and human-in-the-loop governance.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Agentforce** is Salesforce’s autonomous AI agent layer built atop the CRM data model and **Einstein Trust Layer**. Agents reason over user intent using **Topics** (scoped domains), **Instructions** (natural-language policies), and **Actions** (invocable Flows, Apex, or Prompt Builder templates) grounded in live CRM data.',
    whyNeeded:
      'Unbounded LLM chatbots hallucinate policies, leak sensitive fields, and cannot safely execute CRM workflows. Grounded, permission-respecting agents automate tier-1 support and sales prep while honoring Salesforce security.',
    businessUseCase:
      'A Service Agentforce topic `"Order Status & Returns"` uses natural-language instructions plus two **Invocable Actions** (`GetOrderStatus` Flow and `CreateReturnCase` Apex) running under the authenticated user/agent security boundary, escalating exceptions above \$500 to a human agent.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define tight Topics & clear Instructions',
        explanation:
          'Scope each Topic narrowly (e.g., Billing Inquiries vs. Return Requests) and state explicit guardrails—including *when to escalate to a human*.',
      },
      {
        stepNumber: 2,
        title: 'Wrap deterministic logic in Actions (Flow / Apex / Prompt)',
        explanation:
          'Use **Prompt Builder** for grounded drafting/summarization; use **Flow / `@InvocableMethod` Apex** for validated deterministic lookups and record updates.',
      },
      {
        stepNumber: 3,
        title: 'Apply Trust Layer & least-privilege permissions',
        explanation:
          'Einstein Trust Layer applies PII masking, zero-data-retention agreements with supported LLM providers, and toxicity filtering. Scope the agent’s Permission Set strictly to the objects/fields required.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Safe Invocable Apex Action Pattern for Agentforce / Flow',
      source: `public with sharing class ReturnEligibilityAction {
    public class Request {
        @InvocableVariable(required=true description='Order number to evaluate')
        public String orderNumber;
    }
    public class Response {
        @InvocableVariable(description='Whether the order qualifies for self-service return')
        public Boolean isEligible;
        @InvocableVariable(description='Human-readable reason for eligibility decision')
        public String reason;
    }

    @InvocableMethod(label='Check Return Eligibility' description='Verifies 30-day return policy')
    public static List<Response> evaluate(List<Request> requests) {
        // Always enforce bulkification, CRUD/FLS, and deterministic policy rules!
        List<Response> out = new List<Response>();
        for (Request req : requests) {
            Response res = new Response();
            res.isEligible = false;
            res.reason = 'Requires lookup via Order selector in production.';
            out.add(res);
        }
        return out;
    }
}`,
    },
    realWorldApplication:
      'Write crisp `description` text on `@InvocableMethod` and `@InvocableVariable` annotations—Agentforce’s reasoning engine relies directly on those descriptions to choose the right Action and parameters!',
    behindTheScenes:
      'Agentforce does not replace deterministic Apex/Flow rules—it orchestrates them conversationally, keeping policy calculations (discounts, SLA limits, refunds) deterministic and auditable.',
    limitsAndSecurity:
      'Always follow **least privilege** and **human-in-the-loop** approval for irreversible or high-value actions (refunds, mass deletes, legal commitments). Test prompts thoroughly against prompt-injection and off-topic edge cases.',
    commonMistakes: [
      'Granting an AI agent broad `Modify All Data` permissions instead of scoped least-privilege Permission Sets.',
      'Letting an LLM calculate critical financial rules in free text instead of delegating to deterministic Flow/Apex Actions.',
    ],
    bestPractices: [
      'Provide clear human escalation instructions for low-confidence or sensitive requests.',
      'Log every AI-initiated action and review transcripts regularly during phased rollout.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Explain how Topics, Instructions, and Actions work together in Salesforce Agentforce.',
        answer:
          'Topics group related tasks into scoped domains; Instructions tell the agent policy boundaries, tone, and escalation rules; Actions (Flows, `@InvocableMethod` Apex, or Prompt Templates) execute grounded deterministic data retrieval and record changes.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should critical business rules like refund eligibility live inside Apex/Flow Actions rather than solely inside AI prompt instructions?',
        answer:
          'Deterministic Apex/Flow logic guarantees exact, auditable, repeatable compliance with security checks (`WITH USER_MODE`), avoiding LLM hallucinations or prompt-injection bypasses.',
      },
    ],
    handsOnExercise:
      'Draft one Agentforce Topic spec (`Refund Inquiry`) listing its scope, 3 guardrail instructions, human escalation threshold, and 2 required Actions with typed inputs/outputs.',
    knowledgeCheck: {
      question: 'Which Agentforce building block executes deterministic CRM lookups and validated record updates?',
      options: ['Agent Tone', 'Actions (Flows, Invocable Apex, or Prompt Templates)', 'Debug Flag', 'Page Layout'],
      correctIndex: 1,
      explanation:
        'Actions connect the reasoning engine to trusted deterministic Salesforce capabilities such as Flows, `@InvocableMethod` Apex, and Prompt Builder templates.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.copilot_intro.htm&type=5',
      ],
    },
  },
  {
    slug: 'complete-enterprise-delivery-capstone',
    moduleNumber: 10,
    title: 'Complete Enterprise Salesforce Delivery Capstone',
    summary:
      'Tie the entire 120-lesson academy together by delivering a production-grade CRM architecture from discovery and build through CI/CD, security review, and hypercare.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'The **Capstone** synthesizes all 10 Nabha Tech Academy modules into one real-world enterprise delivery lifecycle: **Discovery & NFRs → Data Model & Security → Apex/Flow/LWC Build → Async & Integrations → Testing & Code Analysis → CI/CD Release → Production Support & Hypercare**.',
    whyNeeded:
      'Senior Salesforce engineers and architects succeed not by memorizing isolated syntax, but by executing disciplined end-to-end delivery where every technical choice aligns with business outcomes, security, and maintainability.',
    businessUseCase:
      'Deliver an **Enterprise Order-to-Cash & Support Platform**: Account/Order/Case data model, Private OWD + Role/Sharing + Permission Set Groups, Before-Save Flows + layered Trigger Framework, Batch/Queueable ERP sync via External Credentials + Platform Events, LWC Order Console, 200-row tests, PMD/CI gates, and post-launch observability.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Discover, model & secure',
        explanation:
          'Capture actors, volumes, SLAs, and compliance rules. Draw the ERD, assign External IDs, prevent skew, and design CRUD/FLS/Sharing layers separately.',
      },
      {
        stepNumber: 2,
        title: 'Build cleanly across UI, Automation & Integration',
        explanation:
          'Use declarative-first Flows for simple rules, layered Apex (`Service/Domain/Selector`) + bulkified Triggers for complex logic, modern LWC + LDS for UX, and reliable idempotent Async/Event integrations.',
      },
      {
        stepNumber: 3,
        title: 'Test, scan, deploy & operate',
        explanation:
          'Verify bulk 200-record tests, LWC Jest tests, `System.runAs()` negative access checks, PMD/Graph Engine scans, dry-run PR validations, feature flags, observability dashboards, and quarterly restore drills.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Nabha Tech 10-Module Capstone Readiness Gate',
      source: `[M1] Fundamentals  : Standard objects, clean schema, Lightning UI, Admin config
[M2] Apex Dev      : Collections, selective SOQL, bulk DML, single trigger handler
[M3] Async Apex    : Queueable/Batch/Scheduled boundaries + limit resets
[M4] LWC           : Reactive LWCs, LDS/@wire, Jest tests, accessibility
[M5] Flows         : Before-Save vs After-Save, fault paths, security context
[M6] Security      : Separated CRUD, FLS (USER_MODE/stripInaccessible), Sharing
[M7] Integrations  : Named/External Creds, Composite/Bulk 2.0, Events, retries
[M8] Data & LDV    : External IDs, Query Plan, skew control, archiving, DR
[M9] Architecture  : Layered design, ADRs, Savepoints, Platform Cache, debt plan
[M10] DevOps & AI  : Git PRs, sf CLI CI/CD, PMD, Feature Flags, Agentforce`,
    },
    realWorldApplication:
      'Use this 10-module readiness gate as your personal portfolio checklist when presenting enterprise Salesforce projects in technical interviews or architecture reviews.',
    behindTheScenes:
      'Every production Salesforce system is a living product—plan **Day-2 Operations** (monitoring, archiving, seasonal release testing, permission audits, and backup drills) before Day-1 go-live.',
    limitsAndSecurity:
      'Before go-live, complete a formal security & privacy sign-off: zero hardcoded secrets, least-privilege Integration Users, tested negative `System.runAs()` suites, and verified sandbox PII masking.',
    commonMistakes: [
      'Declaring victory on go-live day without monitoring dashboards, error-log alerts, backup drills, or hypercare ownership.',
      'Optimizing only for short-term sprint speed at the expense of tests, documentation, and security boundaries.',
    ],
    bestPractices: [
      'Maintain concise ADRs explaining key trade-offs (`Flow vs. Apex`, `Single vs. Multi-Org`, `CDC vs. Platform Events`).',
      'Treat every feature through the full lens: **Why → How → Execution → Limits → Security → Failures → Scale → Observability**.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Walk through the end-to-end delivery lifecycle you would run for a new enterprise Order-to-Cash Salesforce application.',
        answer:
          'Start with discovery, NFRs, and 5-year volume estimates; design the data model, External IDs, and layered CRUD/FLS/Sharing security; build modular declarative-first automation, layered bulkified Apex, LWC UI, and idempotent async integrations; validate with 200-row tests, Jest, `System.runAs()`, and Code Analyzer in CI/CD; ship via feature-flagged Quick Deploy with smoke tests; and operate with persistent logging, dashboards, archiving, and tested backup restores.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'What Day-2 operational practices separate a production-grade Salesforce platform from a fragile prototype?',
        answer:
          'Automated CI/CD with static analysis, proactive observability (`Error_Log__e`, `AsyncApexJob`, API limits), periodic permission audits, scheduled LDV archiving, quarterly backup restore drills, and continuous technical-debt management.',
      },
    ],
    handsOnExercise:
      'Assemble a complete capstone portfolio brief for Project 30 (Enterprise Salesforce CRM) touching all 10 modules above, including ERD, security matrix, integration diagram, test summary, and release checklist.',
    knowledgeCheck: {
      question: 'Which principle best captures the Nabha Tech engineering mindset across all 10 Salesforce modules?',
      options: [
        'Copy-paste code until tests hit 75%',
        'Understand execution, respect governor limits, separate security layers, design for scale & failure, and automate delivery',
        'Use Apex for everything and avoid Flows completely',
        'Deploy directly to Production without Git or CI/CD',
      ],
      correctIndex: 1,
      explanation:
        'Great Salesforce engineering combines deep platform execution understanding, strict CRUD/FLS/Sharing separation, bulk & LDV discipline, resilient integrations, and automated DevOps.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/design',
      ],
    },
  },
];

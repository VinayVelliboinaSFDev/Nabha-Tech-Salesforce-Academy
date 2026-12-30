import type { FullLessonContent } from '../curriculum.schema';

export const BATCH_1_NEW_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'batch-apex-isolated-transactions',
    moduleNumber: 3,
    title: 'Batch Apex & Isolated Transaction Scopes',
    summary:
      'Process large data sets safely using Database.Batchable with fresh governor limits on every execute() chunk.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: true,
    simulationSceneId: 'batch-apex-timeline',
    conceptDefinition:
      'Batch Apex lets you process millions of records asynchronously by breaking the work into small chunks (default 200 records, maximum 2,000). Each chunk runs in its own isolated transaction with a fresh set of governor limits.',
    whyNeeded:
      'Synchronous Apex transactions cannot query or update hundreds of thousands of records at once without hitting SOQL row limits (50,000), DML row limits (10,000), or CPU time limits (10,000 ms).',
    businessUseCase:
      'An enterprise org needs to archive or deactivate 250,000 inactive Account records every weekend without locking users out or failing the entire job when 5 records hit validation rules.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'start(Database.BatchableContext bc)',
        explanation:
          'Runs once and returns a Database.QueryLocator (up to 50 million records) or an Iterable describing the scope to process.',
        highlight: 'Runs once',
      },
      {
        stepNumber: 2,
        title: 'execute(Database.BatchableContext bc, List<sObject> scope)',
        explanation:
          'Runs once per chunk. Every execute() invocation receives fresh asynchronous governor limits and commits or rolls back independently.',
        highlight: 'Fresh limits per chunk',
      },
      {
        stepNumber: 3,
        title: 'finish(Database.BatchableContext bc)',
        explanation:
          'Runs once after all chunks complete. Use it for summary emails, telemetry, or chaining the next dependent batch job.',
        highlight: 'Safe chaining point',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'InactiveAccountCleanupBatch.cls',
      source: `public with sharing class InactiveAccountCleanupBatch
    implements Database.Batchable<sObject> {

    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, Status__c
            FROM Account
            WHERE Active__c = false AND Status__c != 'Archived'
        ]);
    }

    public void execute(Database.BatchableContext bc, List<Account> scope) {
        for (Account acct : scope) {
            acct.Status__c = 'Archived';
        }
        Database.SaveResult[] results = Database.update(scope, false);
        for (Database.SaveResult res : results) {
            if (!res.isSuccess()) {
                // Persist failures to a custom error log object in production
                System.debug(LoggingLevel.ERROR, res.getErrors()[0].getMessage());
            }
        }
    }

    public void finish(Database.BatchableContext bc) {
        // Send summary notification or chain another Database.executeBatch() call
    }
}`,
    },
    realWorldApplication:
      'Scheduled nightly data hygiene jobs, recalculating account health scores, archiving stale Cases, and bulk backfills after schema changes.',
    behindTheScenes:
      'Jobs submitted with Database.executeBatch enter the Flex Queue if more than 5 batch jobs are currently active. Salesforce persists the chunk cursor between execute() transactions and resets non-stateful instance variables.',
    limitsAndSecurity:
      'Async Apex allows higher limits per execute() chunk (e.g., 200 SOQL queries, 60,000 ms CPU, 12 MB heap). Keep classes `with sharing` when user-context sharing matters, and remember daily async Apex execution limits (250,000 or 200 × user licenses, whichever is greater).',
    commonMistakes: [
      'Calling Database.executeBatch inside a trigger or loop without guarding the Flex Queue / concurrent limit.',
      'Assuming instance variables keep values across chunks without implementing Database.Stateful.',
    ],
    bestPractices: [
      'Use Database.update(scope, false) for partial success and record failures in a persistent error log.',
      'Chain dependent batch jobs strictly inside finish() to avoid race conditions and row locking.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What are the three required methods of Database.Batchable?',
        answer:
          'start(), execute(), and finish(). start() gathers records once, execute() processes each chunk in an isolated transaction, and finish() runs once after all chunks complete.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'When should you avoid implementing Database.Stateful?',
        answer:
          'Avoid it when you do not need cross-chunk state, because Salesforce must serialize and deserialize member variables between every execute() call, hurting performance and heap usage.',
      },
    ],
    handsOnExercise:
      'Open the Batch Apex Execution Timeline in /simulations, step from Chunk 1 to Chunk 2, and observe the transaction badge and governor-limit counters resetting independently. Then toggle Partial DML Failure.',
    knowledgeCheck: {
      question:
        'If execute() hits an unhandled exception during Chunk 2 of a 5-chunk batch job, what happens to Chunk 1?',
      options: [
        'Chunk 1 is rolled back with Chunk 2',
        'Chunk 1 stays committed because each execute() runs in its own transaction',
        'The entire org enters read-only mode',
      ],
      correctIndex: 1,
      explanation:
        'Every execute() invocation runs in an isolated transaction; only the failing chunk rolls back.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm',
      ],
    },
  },
  {
    slug: 'crud-fls-record-sharing-layers',
    moduleNumber: 6,
    title: 'CRUD vs. FLS vs. Record-Level Sharing',
    summary:
      'Understand why Salesforce enforces object permissions, field permissions, and record-level access as three independent security layers.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    simulationSceneId: 'salesforce-security-layers',
    conceptDefinition:
      'Salesforce data security is evaluated across three separate gates: CRUD (can the user access the object?), FLS (can the user see or edit each specific field?), and Record-Level Sharing (which specific records can the user access?).',
    whyNeeded:
      'Mixing these concepts leads to severe data leaks — for instance, adding `with sharing` to an Apex class enforces record-level sharing ONLY and does NOT automatically enforce CRUD or FLS.',
    businessUseCase:
      'A Support Agent should view Account records owned by their region (Sharing), must never delete Accounts (CRUD), and must not see the sensitive AnnualRevenue__c or Tax_Id__c fields (FLS).',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Evaluate Object-Level Access (CRUD)',
        explanation:
          'Profiles and Permission Sets determine Create, Read, Edit, and Delete rights on the sObject itself.',
        highlight: 'Object gate',
      },
      {
        stepNumber: 2,
        title: 'Evaluate Field-Level Security (FLS)',
        explanation:
          'Even if CRUD Read is granted, FLS independently restricts Read/Edit access on sensitive fields.',
        highlight: 'Field gate',
      },
      {
        stepNumber: 3,
        title: 'Evaluate Record-Level Sharing',
        explanation:
          'Org-Wide Defaults (OWD) set the baseline; Role Hierarchy, Sharing Rules, Teams, and Manual/Apex Sharing open access to specific rows.',
        highlight: 'Row gate',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'AccountSecurityExample.cls',
      source: `public with sharing class AccountSecurityExample {
    public static List<Account> getVisibleAccounts() {
        // WITH USER_MODE enforces CRUD, FLS, and sharing together in SOQL
        return [
            SELECT Id, Name, Industry
            FROM Account
            WITH USER_MODE
            LIMIT 50
        ];
    }
}`,
    },
    realWorldApplication:
      'Multi-region sales teams, partner communities, regulated finance objects, and AppExchange security reviews where strict CRUD/FLS/Sharing enforcement is mandatory.',
    behindTheScenes:
      'Classic Apex runs in system context by default. Adding `with sharing` enforces record sharing only; `WITH USER_MODE` (or `Security.stripInaccessible`) is required to enforce object CRUD and FLS inside Apex.',
    limitsAndSecurity:
      'Always follow the principle of least privilege: set OWD as restrictive as required (often Private), grant base permissions through Permission Sets/Groups rather than bloated Profiles, and test with non-admin users.',
    commonMistakes: [
      'Assuming `with sharing` enforces Field-Level Security (it does NOT).',
      'Testing Apex controllers only as a System Administrator, hiding missing CRUD/FLS/Sharing grants.',
    ],
    bestPractices: [
      'Document CRUD, FLS, and Sharing requirements separately in every design spec.',
      'Use `WITH USER_MODE` for user-facing SOQL/DML whenever supported, and write explicit negative security unit tests.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Does `with sharing` enforce Field-Level Security in Apex?',
        answer:
          'No. `with sharing` enforces record-level sharing rules only. Use `WITH USER_MODE` or `Security.stripInaccessible()` to enforce CRUD and FLS.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How can a user lose access to a record they have CRUD Read on?',
        answer:
          'If the object OWD is Private and the user neither owns the record nor receives access via Role Hierarchy, Sharing Rules, Teams, or manual/Apex sharing.',
      },
    ],
    handsOnExercise:
      'Open the Security Gate simulation in /simulations (try 3D mode to inspect the separate Security Gate, Padlock, and Turnstile props). Trigger "Break It: Simulate FLS Denial" and note which gate blocks access.',
    knowledgeCheck: {
      question: 'Which layer controls whether a user can edit the AnnualRevenue field?',
      options: ['Org-Wide Defaults', 'Field-Level Security (FLS)', 'Role Hierarchy'],
      correctIndex: 1,
      explanation: 'Field-Level Security (FLS) controls Read and Edit permissions on individual fields independently of CRUD and Sharing.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.securityImplGuide.meta/securityImplGuide/salesforce_security_guide.htm',
      ],
    },
  },
  {
    slug: 'rest-oauth-integration-basics',
    moduleNumber: 7,
    title: 'REST Integrations & OAuth 2.0 Flows',
    summary:
      'Connect Salesforce securely to external APIs using OAuth 2.0, Named Credentials, and callout-safe transaction patterns.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: false,
    simulationSceneId: 'oauth-rest-sequence',
    conceptDefinition:
      'External systems authenticate with Salesforce using OAuth 2.0 bearer tokens rather than sharing raw passwords. Outbound Apex callouts use Named Credentials to store endpoints and authentication safely outside source code.',
    whyNeeded:
      'Hardcoding API keys, passwords, or endpoint URLs inside Apex classes creates severe security vulnerabilities and breaks across Sandbox vs. Production deployments.',
    businessUseCase:
      'When an Order is confirmed in Salesforce, fetch live inventory status from an external ERP REST API without exposing credentials to browsers or Git.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Server-side OAuth handshake',
        explanation:
          'A backend service requests a short-lived access token from Salesforce `/services/oauth2/token` using a configured OAuth 2.0 flow.',
        highlight: 'Tokens stay server-side',
      },
      {
        stepNumber: 2,
        title: 'Authorized REST request',
        explanation:
          'Requests pass `Authorization: Bearer <token>` and execute under the integration user’s CRUD, FLS, and Sharing permissions.',
        highlight: 'Least privilege',
      },
      {
        stepNumber: 3,
        title: 'Outbound callout via Named Credential',
        explanation:
          'Apex invokes `callout:NamedCred/path`, keeping secrets encrypted and environment-specific configuration declarative.',
        highlight: 'No hardcoded secrets',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'ErpInventoryClient.cls',
      source: `public with sharing class ErpInventoryClient {
    public static String fetchInventory(String sku) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_Inventory/items/' + EncodingUtil.urlEncode(sku, 'UTF-8'));
        req.setMethod('GET');
        req.setTimeout(10000);

        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() != 200) {
            throw new CalloutException('ERP returned status ' + res.getStatusCode());
        }
        return res.getBody();
    }
}`,
    },
    realWorldApplication:
      'Order-to-Cash ERP sync, shipping carrier tracking, payment gateway webhooks, and multi-org Salesforce integrations.',
    behindTheScenes:
      'Salesforce blocks outbound HTTP callouts after uncommitted DML in the same transaction (`CalloutException: You have uncommitted work pending`). Run callouts first or isolate them in Queueable/Future Apex.',
    limitsAndSecurity:
      'Max 100 callouts per transaction, cumulative callout timeout up to 120 seconds, and never expose OAuth tokens or secrets to browser code or application logs.',
    commonMistakes: [
      'Making an HTTP callout immediately after an `insert` or `update` in the same transaction.',
      'Skipping URL encoding for user-supplied query/path parameters.',
    ],
    bestPractices: [
      'Always use Named Credentials and External Credentials instead of storing secrets in Custom Settings/Labels.',
      'Wrap retryable callouts in Queueable Apex with `Database.AllowsCallouts` and `System.Finalizer`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why should you use Named Credentials instead of hardcoding URLs and tokens?',
        answer:
          'They keep endpoints and encrypted credentials outside Apex code, simplify Sandbox-to-Production promotion, and enforce secure server-side auth management.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why does Salesforce throw "You have uncommitted work pending" during a callout?',
        answer:
          'To avoid holding database locks open while waiting on slow external network I/O. Perform callouts before DML or move them to a separate async transaction.',
      },
    ],
    handsOnExercise:
      'Launch the REST Integration & OAuth 2.0 Swimlanes simulation in /simulations. Toggle Token Cache Hit and trigger the ERP Timeout failure branch.',
    knowledgeCheck: {
      question: 'Which approach prevents exposing OAuth secrets in Apex source code?',
      options: [
        'Storing them in a static Apex constant',
        'Using Named Credentials / External Credentials',
        'Sending them from the browser JavaScript bundle',
      ],
      correctIndex: 1,
      explanation: 'Named Credentials and External Credentials keep endpoints and auth secrets encrypted and managed outside code.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.remoteaccess_oauth_flows.htm&type=5',
      ],
    },
  },
];

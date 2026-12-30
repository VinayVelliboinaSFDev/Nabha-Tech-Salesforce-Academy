import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 16 — Completes Module 7: Salesforce Integrations (12 / 12).
 * Covers Named/External Credentials, Platform Events, Middleware/MuleSoft,
 * Bulk API 2.0, and Integration Reliability (idempotency, retry, backoff, circuit breakers).
 */
export const BATCH_16_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'named-external-credentials',
    moduleNumber: 7,
    title: 'Named Credentials & External Credentials',
    summary:
      'Separate endpoint URLs, authentication protocols, OAuth tokens, and user-level access using modern External Credentials and Named Credentials.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'A **Named Credential** defines the base callout URL and references an **External Credential**, which holds the authentication protocol (OAuth 2.0, Custom, AWS Signature v4), principals, and encrypted secrets. Access to use a principal is granted explicitly via **Permission Sets**.',
    whyNeeded:
      'Storing API keys in Apex code, Custom Settings, or unencrypted fields creates severe security risks and forces code deployments every time sandbox endpoints or credentials rotate.',
    businessUseCase:
      'A single `callout:ERP_Orders` reference in Apex resolves to the staging ERP URL in Sandbox and the production ERP URL in Production, with credentials rotated by admins without touching code.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create an External Credential',
        explanation:
          'Configure the authentication protocol (e.g., OAuth 2.0 Client Credentials or Custom Header) and define a Named Principal or Per-User Principal.',
      },
      {
        stepNumber: 2,
        title: 'Create a Named Credential pointing to it',
        explanation:
          'Set the base URL (`https://api.erp.example.com`) and link the External Credential. No Remote Site Setting is required for URLs managed by Named Credentials.',
      },
      {
        stepNumber: 3,
        title: 'Grant External Credential Principal Access',
        explanation:
          'Assign the principal to a Permission Set and grant that Permission Set only to users or integration accounts that need the callout.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Clean Callout With Zero Hardcoded Secrets',
      source: `public with sharing class ErpClient {
    public static HttpResponse postOrder(String jsonPayload) {
        HttpRequest req = new HttpRequest();
        // Base URL + auth headers are injected securely by Salesforce at runtime
        req.setEndpoint('callout:ERP_Orders/api/v2/orders');
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setBody(jsonPayload);
        return new Http().send(req);
    }
}`,
    },
    realWorldApplication:
      'Prefer **External Credentials + Named Credentials** (modern architecture) over Legacy Named Credentials for all new Salesforce integrations.',
    behindTheScenes:
      'Salesforce decrypts the credential, acquires/refreshes OAuth tokens automatically, and injects the `Authorization` header inside the platform runtime—Apex code never sees the secret.',
    limitsAndSecurity:
      'Follow least privilege: grant **External Credential Principal Access** through a narrowly scoped Permission Set instead of broad admin profiles.',
    commonMistakes: [
      'Forgetting to grant External Credential Principal Access in a Permission Set (resulting in runtime callout auth errors).',
      'Storing bearer tokens or client secrets in Custom Metadata Types (which are readable in source control and metadata deployments).',
    ],
    bestPractices: [
      'Use Named Principals for org-wide server-to-server integrations and Per-User Principals when the external API must act as the individual user.',
      'Use merge fields like `{!$Credential.MyExtCred.ApiKey}` only when custom non-standard headers are required.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you never store API keys or OAuth client secrets in Custom Metadata Types?',
        answer:
          'Custom Metadata Types are unencrypted metadata committed to Git repositories and deployable across sandboxes. External Credentials encrypt secrets at rest and restrict access via Permission Set principal assignments.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Do you still need a Remote Site Setting when making a callout via a Named Credential?',
        answer:
          'No—Salesforce automatically authorizes the base URL configured inside the Named Credential, eliminating duplicate Remote Site Settings.',
      },
    ],
    handsOnExercise:
      'Design the External Credential, Named Principal, Named Credential, and Permission Set layout needed to connect a Sandbox and Production org to a billing webhook.',
    knowledgeCheck: {
      question: 'Where do you grant users permission to invoke a modern External Credential principal?',
      options: [
        'Remote Site Settings',
        'Custom Labels',
        'External Credential Principal Access in a Permission Set or Profile',
        'Sharing Rules',
      ],
      correctIndex: 2,
      explanation:
        'Modern External Credentials enforce least privilege by requiring explicit External Credential Principal Access via a Permission Set (recommended) or Profile.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.securityImplGuide.meta/securityImplGuide/nc_named_creds_and_ext_creds.htm',
      ],
    },
  },
  {
    slug: 'platform-events-event-driven',
    moduleNumber: 7,
    title: 'Platform Events & Publish-Subscribe Integration',
    summary:
      'Decouple Salesforce producers from internal and external consumers using Platform Events, Replay IDs, and Pub/Sub API delivery semantics.',
    level: 'ADVANCED',
    estimatedMinutes: 22,
    isPublicSample: false,
    conceptDefinition:
      '**Platform Events** (`__e`) implement an event-driven publish-subscribe bus inside Salesforce. Producers publish immutable event messages with `EventBus.publish()`, and multiple independent subscribers (Apex triggers, Flows, external Pub/Sub API clients) consume them asynchronously.',
    whyNeeded:
      'Point-to-point triggers tightly couple core CRM saves to every downstream system. Publishing one `Order_Submitted__e` event lets ERP, warehouse, and analytics consumers subscribe independently without modifying the core Order trigger.',
    businessUseCase:
      'When an Order is confirmed, Salesforce publishes `Order_Submitted__e` with **Publish After Commit** so an external MuleSoft consumer listening via the gRPC **Pub/Sub API** never receives phantom events from rolled-back transactions.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose Publish Behavior carefully',
        explanation:
          '`Publish After Commit` fires only if the transaction commits successfully (use for business events). `Publish Immediately` fires even if the transaction rolls back (use for error/audit logging).',
      },
      {
        stepNumber: 2,
        title: 'Publish in bulk with `EventBus.publish()`',
        explanation:
          'Pass a `List<Order_Submitted__e>` and inspect `Database.SaveResult` for each event.',
      },
      {
        stepNumber: 3,
        title: 'Track Replay IDs for durable external recovery',
        explanation:
          'External consumers persist the latest `ReplayId` (retained up to 72 hours on the event bus) so they can resume cleanly after downtime without losing events.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Bulk-Safe Platform Event Publication',
      source: `public with sharing class OrderEventPublisher {
    public static void publishSubmitted(List<Order> confirmedOrders) {
        List<Order_Submitted__e> events = new List<Order_Submitted__e>();
        for (Order ord : confirmedOrders) {
            events.add(new Order_Submitted__e(
                Order_Id__c = ord.Id,
                Account_Id__c = ord.AccountId,
                Total_Amount__c = ord.TotalAmount
            ));
        }
        if (events.isEmpty()) return;

        List<Database.SaveResult> results = EventBus.publish(events);
        for (Database.SaveResult sr : results) {
            if (!sr.isSuccess()) {
                System.debug(LoggingLevel.ERROR, 'Event publish failed: ' + sr.getErrors());
            }
        }
    }
}`,
    },
    realWorldApplication:
      'Use `Publish Immediately` for a custom `Error_Log__e` event so diagnostic logs survive even when a business transaction throws an exception and rolls back!',
    behindTheScenes:
      'Platform Event triggers run asynchronously as the Automated Process user (unless configured via PlatformEventSubscriberConfig) in a completely fresh transaction with reset governor limits.',
    limitsAndSecurity:
      'Platform Events are **at-least-once** delivery—subscribers MUST be idempotent. The event bus retains high-volume events for **72 hours** for replay.',
    commonMistakes: [
      'Using `Publish Immediately` for business-state events like `Invoice_Paid__e`, causing ghost events when the DML transaction rolls back.',
      'Assuming an event is guaranteed to be delivered strictly once without deduplication.',
    ],
    bestPractices: [
      'Include a deterministic `Event_Key__c` / `Correlation_Id__c` field so consumers can deduplicate safely.',
      'Prefer the gRPC **Pub/Sub API** for new external subscribers over legacy Bayeux/CometD streaming.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'When should you choose `Publish Immediately` vs. `Publish After Commit` on a Platform Event?',
        answer:
          'Choose `Publish After Commit` for business events (e.g., `Order_Submitted__e`) so consumers never act on rolled-back data. Choose `Publish Immediately` for error/audit logging events that must persist even when the enclosing transaction fails and rolls back.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must Platform Event subscribers be idempotent?',
        answer:
          'Salesforce event delivery uses at-least-once semantics, and replay workflows can redeliver previously processed messages. Idempotent consumers prevent duplicate records or double billing.',
      },
    ],
    handsOnExercise:
      'Design an `Error_Log__e` Platform Event with `Publish Immediately` and a subscriber trigger that persists rows into `Error_Log__c`.',
    knowledgeCheck: {
      question: 'Which Platform Event publish behavior ensures an error-logging event is still delivered even if the triggering transaction rolls back?',
      options: ['Publish After Commit', 'Publish Immediately', 'Publish On Finish', 'Publish Asynchronously'],
      correctIndex: 1,
      explanation:
        '`Publish Immediately` sends the event when `EventBus.publish()` executes regardless of whether the enclosing database transaction subsequently commits or rolls back.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.platform_events.meta/platform_events/platform_events_intro.htm',
      ],
    },
  },
  {
    slug: 'middleware-mulesoft-patterns',
    moduleNumber: 7,
    title: 'Middleware Integration & MuleSoft Patterns',
    summary:
      'Apply API-led connectivity (System, Process, Experience APIs) and mediation patterns to keep Salesforce decoupled from enterprise back-office systems.',
    level: 'ADVANCED',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'Middleware acts as the integration hub between Salesforce and external systems, handling protocol translation, payload transformation, routing, rate-limit smoothing, and centralized observability. In **MuleSoft API-led connectivity**, APIs are organized into **System**, **Process**, and **Experience** layers.',
    whyNeeded:
      'Salesforce is optimized for CRM workflows, not heavy ETL transformations, multi-system distributed sagas, or adapting legacy SOAP/EDI feeds from dozens of vendors.',
    businessUseCase:
      'A mobile app calls an **Experience API**, which orchestrates a **Process API** combining customer profile data from a **Salesforce System API** and live inventory from an **SAP System API**.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Isolate back-office quirks in System APIs',
        explanation:
          'Expose canonical JSON contracts so downstream teams never deal with SAP RFCs or raw Salesforce custom field names.',
      },
      {
        stepNumber: 2,
        title: 'Compose business logic in Process APIs',
        explanation:
          'Combine, enrich, and route data across multiple System APIs (e.g., Order-to-Cash orchestration).',
      },
      {
        stepNumber: 3,
        title: 'Tailor payloads in Experience APIs',
        explanation:
          'Shape lean responses for web, mobile, and partner portals without modifying underlying System APIs.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'API-Led Layered Architecture Flow',
      source: `[Mobile App]  [Partner Portal]   <-- Experience APIs (lean channel DTOs)
      \\             /
    [Order-to-Cash API]          <-- Process API (orchestration & retries)
       /           \\
[Salesforce API]  [SAP ERP API]  <-- System APIs (unlock & abstract backends)`,
    },
    realWorldApplication:
      'Centralize correlation IDs (`X-Correlation-Id`) generated at the Experience layer and forwarded through every Process and System call into Salesforce logs.',
    behindTheScenes:
      'Middleware absorbs spike traffic via persistent queues (e.g., Anypoint MQ, SQS) and drains events into Salesforce at a controlled pace to prevent `UNABLE_TO_LOCK_ROW` and API limit spikes.',
    limitsAndSecurity:
      'Enforce OAuth 2.0/mTLS between every layer and configure rate-limiting policies at the API gateway before traffic reaches Salesforce.',
    commonMistakes: [
      'Putting complex ERP mapping rules inside Salesforce Apex triggers instead of the middleware Process/System layer.',
      'Skipping correlation IDs, making cross-system incident debugging nearly impossible.',
    ],
    bestPractices: [
      'Reuse System APIs across initiatives instead of cloning one-off connectors.',
      'Use middleware queues to buffer traffic spikes and protect Salesforce concurrency limits.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Explain the three layers of MuleSoft API-led connectivity.',
        answer:
          'System APIs wrap and standardize access to core systems of record (Salesforce, SAP); Process APIs orchestrate business processes across System APIs; Experience APIs tailor responses for specific client channels like web or mobile.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How does middleware help protect Salesforce governor and API limits?',
        answer:
          'Middleware aggregates individual records into Bulk/Composite calls, queues burst traffic to smooth ingestion rates, handles retries centrally, and avoids redundant polling.',
      },
    ],
    handsOnExercise:
      'Diagram an API-led architecture for a retail return flow spanning a Mobile App, Salesforce Service Cloud, a Warehouse ERP, and a Payment Gateway.',
    knowledgeCheck: {
      question: 'In API-led connectivity, which layer should orchestrate data across Salesforce and an ERP system?',
      options: ['Experience API', 'Process API', 'System API', 'UI Layer'],
      correctIndex: 1,
      explanation:
        'Process APIs sit between Experience and System APIs to orchestrate business workflows across multiple underlying systems of record.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.integration_patterns_and_practices.meta/integration_patterns_and_practices/integ_pat_intro_overview.htm',
      ],
    },
  },
  {
    slug: 'bulk-api-2-high-volume',
    moduleNumber: 7,
    title: 'Bulk API 2.0 & High-Volume Data Sync',
    summary:
      'Ingest and query millions of records asynchronously with Bulk API 2.0 automatic batching, CSV streams, and External ID upserts.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      '**Bulk API 2.0** is a RESTful asynchronous API designed for loading, updating, upserting, deleting, or querying **hundreds of thousands to millions** of records. Unlike Bulk API 1.0, Salesforce automatically splits uploaded CSV data into server-managed batches.',
    whyNeeded:
      'Standard REST and Composite APIs hit daily API call limits and timeouts quickly on large migrations or nightly ERP warehouse loads.',
    businessUseCase:
      'A nightly pipeline upserts 250,000 inventory records into Salesforce using a single Bulk API 2.0 **ingest job** keyed by `SKU__c` (External ID), then downloads `successfulResults` and `failedResults` CSVs for reconciliation.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create an ingest job (`POST /jobs/ingest`)',
        explanation:
          'Specify `object`, `operation` (`insert`, `update`, `upsert`, `delete`), `externalIdFieldName` (for upsert), and `contentType: CSV`.',
      },
      {
        stepNumber: 2,
        title: 'Upload CSV data & close the job (`UploadComplete`)',
        explanation:
          'Stream CSV chunks (up to 150 MB per job), then `PATCH` state to `UploadComplete` so Salesforce begins asynchronous processing.',
      },
      {
        stepNumber: 3,
        title: 'Poll job state & retrieve result CSVs',
        explanation:
          'Wait for `JobComplete` or `Failed`, then fetch `successfulResults`, `failedResults`, and `unprocessedRecords` for full reconciliation.',
      },
    ],
    codeExample: {
      language: 'json',
      title: 'Create Bulk API 2.0 Upsert Job Payload',
      source: `// POST /services/data/v60.0/jobs/ingest
{
  "object": "Product2",
  "operation": "upsert",
  "externalIdFieldName": "SKU__c",
  "contentType": "CSV",
  "lineEnding": "LF"
}`,
    },
    realWorldApplication:
      'Bulk API 2.0 processes records in parallel chunks—sort child CSV rows by `ParentId` before upload to minimize parent record lock contention (`UNABLE_TO_LOCK_ROW`).',
    behindTheScenes:
      'Salesforce handles batch chunking automatically and enforces a daily cap of **150 million records** across Bulk API 2.0 ingest jobs per 24-hour rolling window.',
    limitsAndSecurity:
      'Bulk API 2.0 triggers, Flows, and validation rules still run on each internal batch (default 200 records). Always review failed/unprocessed CSVs—partial failures do NOT abort the entire job.',
    commonMistakes: [
      'Using Bulk API 2.0 for tiny 5-record real-time updates (unnecessary async overhead).',
      'Ignoring `unprocessedRecords` and `failedResults` CSVs after `JobComplete`.',
    ],
    bestPractices: [
      'Use `upsert` with an indexed External ID for repeatable, idempotent nightly syncs.',
      'Pre-sort child records by parent lookup ID to reduce lock contention.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'What is the biggest operational advantage of Bulk API 2.0 over Bulk API 1.0?',
        answer:
          'Bulk API 2.0 eliminates manual client-side batch slicing: you upload a CSV stream and Salesforce automatically partitions it into optimal batches for parallel processing, simplifying client code and improving throughput.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you sort child CSV rows by their parent Account ID before a Bulk API 2.0 load?',
        answer:
          'Sorting groups sibling records into the same batch, reducing the chance of two parallel threads locking the same parent Account simultaneously and throwing `UNABLE_TO_LOCK_ROW`.',
      },
    ],
    handsOnExercise:
      'Outline the 5 HTTP calls in a complete Bulk API 2.0 upsert lifecycle from job creation through downloading `failedResults`.',
    knowledgeCheck: {
      question: 'Which state transition tells Salesforce to begin processing CSV data uploaded to a Bulk API 2.0 ingest job?',
      options: ['Open', 'UploadComplete', 'JobComplete', 'ReadyToRun'],
      correctIndex: 1,
      explanation:
        'After uploading CSV data, you `PATCH` the job state to `UploadComplete` to trigger asynchronous batch processing.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.api_asynch.meta/api_asynch/bulk_api_2_0.htm',
      ],
    },
  },
  {
    slug: 'integration-reliability-idempotency',
    moduleNumber: 7,
    title: 'Idempotency, Retry, Backoff & Circuit Breakers',
    summary:
      'Engineer resilient Salesforce integrations that survive timeouts, duplicate deliveries, and downstream outages without corrupting data.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Reliable integrations assume networks fail. **Idempotency** ensures retrying the same request produces the same result with no duplicates. **Exponential backoff with jitter** spaces retries safely. **Dead-letter logs** capture exhausted failures. **Circuit breakers** temporarily stop calling a failing downstream service.',
    whyNeeded:
      'When an HTTP timeout occurs, you often cannot tell whether the remote server rejected the request or processed it before the response dropped. Retrying a non-idempotent `POST` without a deduplication key creates duplicate orders or double charges.',
    businessUseCase:
      'An Order sync sends an `Idempotency-Key` header (the Salesforce Order `Id` + version) to the ERP, retries `503`/`429` up to 4 times via chained Queueable/backoff, and writes permanent failures to an `Integration_Log__c` object with a manual replay action.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Assign a deterministic idempotency key',
        explanation:
          'Use an External ID or unique request UUID stored on the target record so duplicate `POST`/`upsert` calls return or update the original record instead of creating a clone.',
      },
      {
        stepNumber: 2,
        title: 'Retry only transient failures with bounded backoff',
        explanation:
          'Retry `429`, `502`, `503`, `504`, and network timeouts with exponentially increasing delay + random jitter. Never retry `400` validation errors blindly.',
      },
      {
        stepNumber: 3,
        title: 'Persist exhausted errors for alerting & replay',
        explanation:
          'Log sanitized metadata (correlation ID, object ID, status code, retry count, error summary) to a dead-letter log and alert the support team.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Bounded Retry Decision Helper',
      source: `public with sharing class IntegrationRetryPolicy {
    public static final Integer MAX_RETRIES = 4;

    public static Boolean shouldRetry(Integer statusCode, Integer attemptCount) {
        if (attemptCount >= MAX_RETRIES) return false;
        return statusCode == 429 || statusCode == 502 || statusCode == 503 || statusCode == 504;
    }

    public static Integer computeBackoffMinutes(Integer attemptCount) {
        // Exponential backoff: 1, 2, 4, 8 minutes (Queueable delay cap: 10 mins)
        Integer delay = (Integer) Math.pow(2, Math.max(0, attemptCount - 1));
        return Math.min(delay, 10);
    }
}`,
    },
    realWorldApplication:
      'Combine `AsyncOptions.MinimumQueueableDelayInMinutes` (0–10 minutes) with a custom retry counter for native Salesforce exponential backoff inside Queueable Apex.',
    behindTheScenes:
      'Adding random jitter to backoff intervals prevents a "thundering herd" where thousands of queued jobs wake up and hammer a recovering downstream API at the exact same second.',
    limitsAndSecurity:
      'Never store full request/response bodies containing credit cards, passwords, or raw OAuth tokens inside `Integration_Log__c`. Scrub sensitive fields before logging.',
    commonMistakes: [
      'Unbounded retry loops that consume daily async Apex and API limits during an outage.',
      'Logging full authorization headers or PII into searchable custom log objects.',
    ],
    bestPractices: [
      'Use unique External IDs for inbound Salesforce idempotency (`upsert`).',
      'Track metrics: success rate, p95 latency, retry rate, and dead-letter queue depth.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'How do you make an outbound Salesforce-to-ERP Order creation callout safe to retry after a read timeout?',
        answer:
          'Generate and send a deterministic idempotency key (such as the Salesforce Order ID) with every attempt so the ERP recognizes duplicates and returns the existing order instead of creating a second one.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why is jitter added to exponential backoff retry schedules?',
        answer:
          'Jitter randomizes each job’s retry delay so many failed requests do not retry in lockstep and overwhelm a downstream service the moment it comes back online.',
      },
    ],
    handsOnExercise:
      'Add a `MinimumQueueableDelayInMinutes` parameter and a maximum retry dead-letter branch to an existing Queueable callout handler.',
    knowledgeCheck: {
      question: 'Which pattern stops an integration from repeatedly hammering a downstream API that is already experiencing an outage?',
      options: ['Singleton', 'Circuit Breaker', 'Facade', 'Builder'],
      correctIndex: 1,
      explanation:
        'A Circuit Breaker trips open after consecutive failures, failing fast or queueing work for a cooldown period before sending probe requests.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/apex_class_System_AsyncOptions.htm',
      ],
    },
  },
];

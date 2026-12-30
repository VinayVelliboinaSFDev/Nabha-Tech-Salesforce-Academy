import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 15 — Module 7: Salesforce Integrations (Part 1 of 2, 6 lessons).
 * Covers integration patterns, HTTP/REST fundamentals, Salesforce REST/Composite APIs,
 * SOAP APIs, Apex @RestResource, and outbound Apex HTTP callouts.
 */
export const BATCH_15_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'integration-fundamentals-patterns',
    moduleNumber: 7,
    title: 'Integration Fundamentals: Sync vs Async & Middleware',
    summary:
      'Choose between point-to-point, middleware, synchronous request-reply, and asynchronous fire-and-forget integration patterns.',
    level: 'BEGINNER',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce integration connects CRM data and processes with external systems (ERPs, billing engines, data warehouses, support portals). Architects choose between **synchronous** (caller waits for an immediate response) and **asynchronous** (caller submits work and continues) communication, and between **point-to-point** links and **middleware/ESB** orchestration.',
    whyNeeded:
      'Directly coupling every external system to Salesforce synchronously creates fragile chains, exhausts concurrent callout limits, and breaks whenever a downstream API experiences latency or downtime.',
    businessUseCase:
      'A real-time shipping rate quote on an Opportunity page uses a synchronous request-reply callout, while syncing closed-won Orders to an ERP uses asynchronous Platform Events or Queueable Apex so the rep is never blocked.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Classify latency and consistency requirements',
        explanation:
          'Ask whether the user needs the external answer immediately on screen (synchronous) or whether eventual consistency within seconds/minutes is acceptable (asynchronous).',
      },
      {
        stepNumber: 2,
        title: 'Choose direction and pattern',
        explanation:
          'Identify Remote Call-In (external calls Salesforce), Remote Process Invocation (Salesforce calls external), Batch Data Sync (high-volume scheduled), or Publish-Subscribe (event-driven).',
      },
      {
        stepNumber: 3,
        title: 'Decide on point-to-point vs. middleware',
        explanation:
          'Point-to-point works for 1–2 simple integrations; middleware (MuleSoft, Boomi, AWS EventBridge) centralizes transformation, routing, retries, and security across many systems.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Choosing Sync vs Async Callout Entry Points',
      source: `public with sharing class OrderIntegrationRouter {
    // Use Queueable for non-blocking post-commit ERP sync
    public static Id enqueueErpSync(Set<Id> orderIds) {
        return System.enqueueJob(new ErpOrderSyncQueueable(orderIds));
    }

    // Use synchronous callout ONLY when UI requires an immediate response
    @AuraEnabled
    public static Decimal fetchLiveShippingQuote(String postalCode, Decimal weightKg) {
        return ShippingRateClient.getQuote(postalCode, weightKg);
    }
}`,
    },
    realWorldApplication:
      'Document every integration with direction, trigger event, volume per day, SLA, retry policy, and error owner before writing code.',
    behindTheScenes:
      'Salesforce caps concurrent long-running callouts (>5 seconds) at 10 per org across all synchronous transactions, so slow external APIs can starve unrelated users if invoked synchronously.',
    limitsAndSecurity:
      'Never perform an outbound HTTP callout while holding uncommitted database locks from DML in the same transaction—Salesforce throws `CalloutException: You have uncommitted work pending`.',
    commonMistakes: [
      'Calling an external ERP synchronously from an Apex trigger via `@future` overload or blocking users when async is sufficient.',
      'Building N×N point-to-point integrations without an integration catalog or canonical data model.',
    ],
    bestPractices: [
      'Prefer asynchronous, event-driven patterns for system-of-record synchronization.',
      'Use middleware whenever complex multi-system orchestration, format transformation, or guaranteed delivery is required.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'When should you prefer asynchronous integration over synchronous integration in Salesforce?',
        answer:
          'Use asynchronous integration whenever the end user does not need an immediate response on screen—such as ERP order sync, invoice posting, or bulk updates—to avoid blocking UI threads and hitting long-running callout limits.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What are the main drawbacks of point-to-point integrations at enterprise scale?',
        answer:
          'Point-to-point integrations create tight coupling, duplicated authentication and transformation logic, inconsistent retry/error handling, and high maintenance cost as the number of connected systems grows.',
      },
    ],
    handsOnExercise:
      'Classify three business scenarios (live credit check, nightly warehouse sync, Order Created notification) by pattern, direction, sync vs. async, and recommended Salesforce mechanism.',
    knowledgeCheck: {
      question: 'Which exception occurs if Apex executes DML and then immediately attempts a synchronous HTTP callout in the same transaction?',
      options: [
        'System.LimitException: Too many DML rows',
        'System.CalloutException: You have uncommitted work pending',
        'System.QueryException: List has no rows',
        'System.NullPointerException',
      ],
      correctIndex: 1,
      explanation:
        'Salesforce forbids making HTTP callouts after uncommitted DML in the same transaction so external side effects cannot disagree with a rolled-back database transaction.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.integration_patterns_and_practices.meta/integration_patterns_and_practices/integ_pat_intro_overview.htm',
      ],
    },
  },
  {
    slug: 'rest-api-fundamentals-http',
    moduleNumber: 7,
    title: 'REST API Fundamentals, Methods & Status Codes',
    summary:
      'Master HTTP verbs (GET, POST, PATCH, DELETE), JSON payloads, headers, idempotency, and standard HTTP status codes.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      '**REST (Representational State Transfer)** is an architectural style built on standard HTTP. Clients interact with named **resources** (such as `/services/data/v60.0/sobjects/Account/{id}`) using standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), headers (`Authorization`, `Content-Type`), and JSON payloads.',
    whyNeeded:
      'Every modern Salesforce integration—outbound Apex callouts, external apps reading CRM records, and LWC fetch integrations—relies on reading and returning accurate HTTP semantics.',
    businessUseCase:
      'A mobile field-service app updates a Case status using `PATCH /sobjects/Case/500xx...` and inspects `204 No Content` on success, `401 Unauthorized` to trigger token refresh, and `429 Too Many Requests` to back off.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose the right HTTP method',
        explanation:
          '`GET` reads safely, `POST` creates new resources, `PATCH` performs partial updates, `PUT` replaces a resource (idempotent), and `DELETE` removes it.',
      },
      {
        stepNumber: 2,
        title: 'Set required headers',
        explanation:
          'Send `Authorization: Bearer <token>`, `Content-Type: application/json`, and `Accept: application/json`.',
      },
      {
        stepNumber: 3,
        title: 'Branch strictly on status code families',
        explanation:
          '`2xx` = success, `4xx` = client/auth/validation error (fix payload or refresh token; do not blindly retry `400`), `5xx` = server error (safe to retry with backoff for idempotent operations).',
      },
    ],
    codeExample: {
      language: 'json',
      title: 'Sample PATCH Request and Error Handling Payload',
      source: `// Request: PATCH /services/data/v60.0/sobjects/Account/001xx000003DGbYAAW
{
  "Phone": "+1-415-555-0199",
  "Description": "Updated via billing sync"
}

// 400 Bad Request example returned by Salesforce REST API:
[
  {
    "message": "Invalid phone format",
    "errorCode": "FIELD_CUSTOM_VALIDATION_EXCEPTION",
    "fields": ["Phone"]
  }
]`,
    },
    realWorldApplication:
      'Treat `429` and `503` as retryable with exponential backoff and jitter; send `400`/`422` validation failures to an error queue for human or data correction.',
    behindTheScenes:
      'REST is stateless: every HTTP request must carry authentication and context so any server node in a load-balanced pool can handle it independently.',
    limitsAndSecurity:
      'Always use HTTPS (TLS 1.2+). Never pass bearer tokens or API keys in query strings where proxies and server logs can record them.',
    commonMistakes: [
      'Retrying `400 Bad Request` or `404 Not Found` errors in an infinite loop.',
      'Sending `GET` requests that mutate database state.',
    ],
    bestPractices: [
      'Use `PATCH` for partial sObject updates so untouched fields are not overwritten.',
      'Log HTTP status codes, correlation IDs, and sanitized error codes without logging tokens or PII.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the difference between `PUT` and `PATCH` in REST APIs?',
        answer:
          '`PUT` replaces the entire target resource representation (or upserts it idempotently), whereas `PATCH` applies a partial modification containing only the fields that need to change.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which HTTP status codes should trigger automatic retry vs. dead-lettering?',
        answer:
          'Transient codes like `429 Too Many Requests`, `502`, `503`, and `504` are candidates for bounded exponential backoff retries (when idempotent), while `400`, `403`, `404`, and `422` indicate payload, permission, or routing problems that should not be blindly retried.',
      },
    ],
    handsOnExercise:
      'Map `200`, `201`, `204`, `400`, `401`, `403`, `404`, `429`, and `503` to the exact client action your Salesforce integration framework should take.',
    knowledgeCheck: {
      question: 'Which HTTP status code indicates an API client has exceeded its rate limit and should back off before retrying?',
      options: ['401 Unauthorized', '403 Forbidden', '429 Too Many Requests', '500 Internal Server Error'],
      correctIndex: 2,
      explanation:
        'HTTP `429 Too Many Requests` specifically signals rate limiting; well-behaved clients inspect any `Retry-After` header and apply exponential backoff.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_rest.htm',
      ],
    },
  },
  {
    slug: 'salesforce-rest-composite-apis',
    moduleNumber: 7,
    title: 'Salesforce REST, Query & Composite APIs',
    summary:
      'Minimize API call consumption using standard sObject endpoints, SOQL Query API, Composite requests, and SObject Collections.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Beyond single-record sObject endpoints, Salesforce provides the **Query API** (`/query`), **Composite API** (up to 25 dependent subrequests in one HTTP call using `referenceId`), **Composite Graph**, and **SObject Collections** (up to 200 records create/update/upsert/delete in a single API call).',
    whyNeeded:
      'Creating an Account, Contact, and Opportunity via separate HTTP calls consumes 3 API calls and risks partial orphan records; Composite requests execute them in one round-trip with optional `allOrNone` atomicity.',
    businessUseCase:
      'An e-commerce checkout service creates an Account, references `@{newAccount.id}` for the Contact, and creates an Order in one atomic Composite API call (`allOrNone: true`), cutting network latency and API quota usage by 66%.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose the right REST resource for your batch size',
        explanation:
          'Single record → sObject API; 2–200 homogeneous records → SObject Collections; up to 25 interdependent calls → Composite API; thousands/millions → Bulk API 2.0.',
      },
      {
        stepNumber: 2,
        title: 'Chain records with `referenceId`',
        explanation:
          'Reference outputs of earlier subrequests using `@{refId.id}` inside later subrequest bodies or URLs.',
      },
      {
        stepNumber: 3,
        title: 'Set `allOrNone` deliberately',
        explanation:
          'Use `allOrNone: true` when subrequests must roll back together on any failure, or `false` to allow partial success.',
      },
    ],
    codeExample: {
      language: 'json',
      title: 'Atomic Composite Request (Account + Contact)',
      source: `// POST /services/data/v60.0/composite
{
  "allOrNone": true,
  "compositeRequest": [
    {
      "method": "POST",
      "url": "/services/data/v60.0/sobjects/Account",
      "referenceId": "newAccount",
      "body": { "Name": "Acme Logistics" }
    },
    {
      "method": "POST",
      "url": "/services/data/v60.0/sobjects/Contact",
      "referenceId": "newContact",
      "body": {
        "LastName": "Patel",
        "AccountId": "@{newAccount.id}"
      }
    }
  ]
}`,
    },
    realWorldApplication:
      'Monitor daily API consumption via the `Limits` REST endpoint or `Sforce-Limit-Info` response header (`api-usage=1234/15000`).',
    behindTheScenes:
      'A standard Composite request counts as a **single** API call toward your org’s 24-hour API limit, even though it executes up to 25 subrequests (up to 5 can be query subrequests).',
    limitsAndSecurity:
      'Composite API honors the authenticated integration user’s CRUD, FLS, and record-level sharing identically to standard REST calls. Always pin explicit API versions (e.g., `v60.0`).',
    commonMistakes: [
      'Looping 200 single-record `POST /sobjects/Account` calls instead of one SObject Collections call.',
      'Ignoring `nextRecordsUrl` when paginating large `/query` results (>2,000 rows).',
    ],
    bestPractices: [
      'Prefer SObject Collections for homogeneous multi-record DML up to 200 records.',
      'Use `Sforce-Limit-Info` telemetry in external middleware to alert before hitting 80% of daily API quota.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How many subrequests can a single Salesforce Composite API request contain, and how many API calls does it consume?',
        answer:
          'A standard Composite API call can contain up to 25 subrequests (at most 5 of which can be queries) and counts as 1 API call against the org’s 24-hour API request limit.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you choose SObject Collections over the Composite API?',
        answer:
          'Use SObject Collections when creating, updating, upserting, or deleting up to 200 independent records in one request; use Composite API when chaining dependent operations (such as Account → Contact → Opportunity) via `referenceId`.',
      },
    ],
    handsOnExercise:
      'Design a Composite API payload that creates an Account, links a Contact via `@{refAccount.id}`, and creates a follow-up Task atomically with `allOrNone: true`.',
    knowledgeCheck: {
      question: 'Which property in a Composite API request enables all subrequests to roll back if any single subrequest fails?',
      options: ['atomic: true', 'rollbackOnError: true', 'allOrNone: true', 'strictMode: true'],
      correctIndex: 2,
      explanation:
        'Setting `allOrNone: true` wraps the Composite request in a single transaction so any failed subrequest rolls back all preceding subrequests.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_composite_composite.htm',
      ],
    },
  },
  {
    slug: 'soap-api-enterprise-partner-wsdl',
    moduleNumber: 7,
    title: 'SOAP API, Enterprise WSDL & Partner WSDL',
    summary:
      'Understand XML/WSDL-based Salesforce SOAP integrations and choose accurately between strongly typed Enterprise WSDL and loosely typed Partner WSDL.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce’s **SOAP API** exchanges strongly specified XML envelopes described by a **WSDL (Web Services Description Language)** contract. Salesforce offers two core WSDLs: **Enterprise WSDL** (strongly typed to one org’s exact schema) and **Partner WSDL** (loosely typed, works across any org schema).',
    whyNeeded:
      'Legacy ERPs (SAP, Oracle, mainframe middleware) and strict contract-first enterprise environments frequently require WSDL/SOAP rather than REST/JSON.',
    businessUseCase:
      'An ISV product connecting to 500 customer orgs with different custom fields uses the **Partner WSDL** so one codebase works everywhere, while an internal single-org Java ERP adapter uses the **Enterprise WSDL** for compile-time type safety.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose Enterprise vs. Partner WSDL',
        explanation:
          'Enterprise WSDL = single org, strongly typed (`Account`, `Custom_Obj__c`), must regenerate when schema changes. Partner WSDL = multi-org/ISV, loosely typed (`sObject`), resilient to schema drift.',
      },
      {
        stepNumber: 2,
        title: 'Authenticate and obtain `sessionId` + `serverUrl`',
        explanation:
          'Call `login()` (or OAuth 2.0) and send the returned session ID in the SOAP `SessionHeader` for subsequent operations.',
      },
      {
        stepNumber: 3,
        title: 'Evaluate REST vs. SOAP pragmatically',
        explanation:
          'Prefer REST/JSON for new web, mobile, and microservice integrations; use SOAP when strict XML contracts, WS-Security, or legacy ERP adapters require it.',
      },
    ],
    codeExample: {
      language: 'xml',
      title: 'Minimal Salesforce SOAP Query Envelope',
      source: `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:enterprise.soap.sforce.com">
  <soapenv:Header>
    <urn:SessionHeader>
      <urn:sessionId>SESSION_ID_PLACEHOLDER</urn:sessionId>
    </urn:SessionHeader>
  </soapenv:Header>
  <soapenv:Body>
    <urn:query>
      <urn:queryString>SELECT Id, Name FROM Account LIMIT 5</urn:queryString>
    </urn:query>
  </soapenv:Body>
</soapenv:Envelope>`,
    },
    realWorldApplication:
      'When using Enterprise WSDL in CI/CD, regenerate and commit the client stubs whenever custom fields or objects used by the integration are modified.',
    behindTheScenes:
      'SOAP messages carry higher payload overhead than JSON due to XML tags and namespaces, but enforce formal XSD schema validation at compile/parse time.',
    limitsAndSecurity:
      'SOAP API shares the same 24-hour API call limits and object/field/sharing enforcement as REST API. Always protect WSDL credentials via least-privilege integration users.',
    commonMistakes: [
      'Choosing Enterprise WSDL for a multi-org ISV application where every customer has a different schema.',
      'Forgetting to pass `SessionHeader` or sending requests to the login URL instead of the returned `serverUrl`.',
    ],
    bestPractices: [
      'Use Partner WSDL for generic ETL tools, middleware, and multi-org integrations.',
      'Use REST API for greenfield integrations unless SOAP/WSDL is an explicit external constraint.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the key difference between Enterprise WSDL and Partner WSDL?',
        answer:
          'Enterprise WSDL is strongly typed and tied to one specific org’s metadata (requiring regeneration on schema changes), whereas Partner WSDL is loosely typed and works dynamically across multiple orgs without regeneration.',
      },
      {
        difficulty: 'BASIC',
        question: 'When would you still choose SOAP API over REST API for a Salesforce integration?',
        answer:
          'When integrating with legacy enterprise systems or ESBs that require formal WSDL/XSD contracts, XML envelopes, or existing prebuilt SOAP connectors.',
      },
    ],
    handsOnExercise:
      'Compare two projects—an internal ERP connected to one Production org and a SaaS backup tool serving 200 customers—and justify which WSDL (or REST API) fits each.',
    knowledgeCheck: {
      question: 'Which WSDL is best suited for an ISV vendor building a single integration that connects to hundreds of different customer Salesforce orgs?',
      options: ['Enterprise WSDL', 'Partner WSDL', 'Apex WSDL', 'Tooling WSDL'],
      correctIndex: 1,
      explanation:
        'Partner WSDL is loosely typed and org-agnostic, so it works across customer orgs with differing custom objects and fields without regenerating stubs.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.api.meta/api/sforce_api_quickstart_steps.htm',
      ],
    },
  },
  {
    slug: 'apex-rest-services-resource',
    moduleNumber: 7,
    title: 'Apex REST Services (@RestResource)',
    summary:
      'Expose custom business endpoints in Salesforce using `@RestResource`, HTTP method annotations, request validation, and structured status codes.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'When standard sObject/Composite REST APIs cannot express complex multi-step business logic, developers annotate a `global` Apex class with **`@RestResource(urlMapping=...)`** and expose `@HttpGet`, `@HttpPost`, `@HttpPut`, `@HttpPatch`, or `@HttpDelete` methods accessible under `/services/apexrest/...`.',
    whyNeeded:
      'External systems often prefer calling one coarse-grained domain endpoint (e.g., `/v1/orders/submit`) that validates business rules, upserts related records, and returns a clean domain DTO.',
    businessUseCase:
      'A partner portal calls `POST /services/apexrest/v1/cases/intake` to validate a serial number, attach an Entitlement, create a Case, and return `{ caseNumber, slaTier }` with HTTP `201 Created`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Declare a `global with sharing` `@RestResource` class',
        explanation:
          'Define a versioned `urlMapping` such as `/v1/cases/*` so future breaking changes can ship under `/v2/`.',
      },
      {
        stepNumber: 2,
        title: 'Validate input and enforce CRUD/FLS + sharing',
        explanation:
          'Use `WITH USER_MODE`, `as user`, or `Security.stripInaccessible()`, and never trust caller-supplied IDs or fields blindly.',
      },
      {
        stepNumber: 3,
        title: 'Return explicit HTTP status codes via `RestContext.response`',
        explanation:
          'Set `res.statusCode` to `200`, `201`, `400`, `404`, or `409` with a consistent JSON error body (never leaking Apex stack traces).',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Versioned Custom Apex REST Endpoint',
      source: `@RestResource(urlMapping='/v1/accounts/*')
global with sharing class AccountLookupRestService {
    global class AccountDto {
        public Id id;
        public String name;
    }

    @HttpGet
    global static void getAccountById() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        String accountId = req.requestURI.substringAfterLast('/');

        List<Account> rows = [
            SELECT Id, Name FROM Account WHERE Id = :accountId WITH USER_MODE LIMIT 1
        ];
        if (rows.isEmpty()) {
            res.statusCode = 404;
            res.responseBody = Blob.valueOf('{"error":"ACCOUNT_NOT_FOUND"}');
            return;
        }
        AccountDto dto = new AccountDto();
        dto.id = rows[0].Id;
        dto.name = rows[0].Name;
        res.statusCode = 200;
        res.addHeader('Content-Type', 'application/json');
        res.responseBody = Blob.valueOf(JSON.serialize(dto));
    }
}`,
    },
    realWorldApplication:
      'Always test `@RestResource` classes in Apex unit tests by populating `RestContext.request` and `RestContext.response` before calling the static handler method.',
    behindTheScenes:
      'Custom Apex REST endpoints still require OAuth 2.0 authentication (unless deliberately exposed on a public Site—rarely appropriate for sensitive data) and count toward daily API limits.',
    limitsAndSecurity:
      'Custom Apex REST does NOT automatically enforce CRUD/FLS. Always declare `with sharing`, enforce `WITH USER_MODE`/`as user`, and sanitize all dynamic inputs.',
    commonMistakes: [
      'Exposing raw internal `Exception.getStackTraceString()` in HTTP error responses.',
      'Skipping CRUD/FLS checks because the endpoint already requires OAuth authentication.',
    ],
    bestPractices: [
      'Version every `urlMapping` (`/v1/...`) for backwards-compatible evolution.',
      'Keep `@RestResource` thin—delegate business logic to a dedicated service class.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you build a custom `@RestResource` Apex class instead of using standard Salesforce REST/Composite APIs?',
        answer:
          'Use standard REST/Composite APIs whenever simple CRUD or multi-object creation suffices. Build a custom `@RestResource` only when complex server-side orchestration, custom validation, external payload translation, or specialized domain contracts are required.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you unit test an `@RestResource` method in Apex?',
        answer:
          'Construct `RestRequest` and `RestResponse` instances in the test method, assign `requestURI`, `httpMethod`, and `requestBody` on `RestContext.request`, invoke the annotated static method directly, and assert `RestContext.response.statusCode` and body.',
      },
    ],
    handsOnExercise:
      'Write a `@HttpPost` endpoint `/v1/leads/capture` that validates `email` is non-blank, inserts a Lead `as user`, and returns HTTP `201` with `{ id }` or `400` on invalid input.',
    knowledgeCheck: {
      question: 'Which Apex object lets an `@RestResource` method explicitly set the HTTP response status code (e.g., `201` or `404`)?',
      options: ['HttpResponse', 'RestContext.response', 'System.Response', 'AuraHandledException'],
      correctIndex: 1,
      explanation:
        'Assign `RestContext.response.statusCode` (and `responseBody` / headers) inside your `@RestResource` method to control the exact HTTP response returned to callers.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_rest_intro.htm',
      ],
    },
  },
  {
    slug: 'apex-http-callouts-timeouts',
    moduleNumber: 7,
    title: 'Apex HTTP Callouts, Timeouts & JSON Parsing',
    summary:
      'Execute outbound REST calls safely using `Http`, `HttpRequest`, `HttpResponse`, explicit timeouts, typed JSON parsing, and `HttpCalloutMock`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Apex initiates outbound HTTP requests using three core classes: **`Http`**, **`HttpRequest`** (endpoint, method, headers, body, timeout), and **`HttpResponse`** (status code, headers, body). Production callouts reference **Named Credentials** (`callout:...`) instead of hardcoded URLs or secrets.',
    whyNeeded:
      'Real-world Salesforce apps routinely fetch tax rates, verify shipping addresses, send payment events, or sync statuses with external SaaS APIs.',
    businessUseCase:
      'A `Queueable` class annotated with `Database.AllowsCallouts` calls `callout:Billing_API/v1/invoices` with a 20-second timeout, deserializes the JSON into a strongly typed wrapper class, and logs any non-`2xx` status.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Build `HttpRequest` with Named Credential & timeout',
        explanation:
          'Default timeout is 10 seconds; configure up to 120 seconds (120,000 ms) per request while respecting the 120-second cumulative transaction limit.',
      },
      {
        stepNumber: 2,
        title: 'Validate status code before parsing JSON',
        explanation:
          'Only deserialize the success DTO when `statusCode >= 200 && statusCode < 300`; handle `4xx`/`5xx` gracefully.',
      },
      {
        stepNumber: 3,
        title: 'Mock every callout in Apex tests',
        explanation:
          'Implement `HttpCalloutMock` and call `Test.setMock(HttpCalloutMock.class, mock)` because Apex tests cannot make live internet callouts.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Safe Outbound Callout Using a Named Credential',
      source: `public with sharing class BillingCalloutClient {
    public class InvoiceResponse {
        public String invoiceId;
        public String status;
    }

    public static InvoiceResponse fetchInvoice(String externalId) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Billing_API/v1/invoices/' + EncodingUtil.urlEncode(externalId, 'UTF-8'));
        req.setMethod('GET');
        req.setTimeout(15000);

        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() != 200) {
            throw new CalloutException('Billing API returned HTTP ' + res.getStatusCode());
        }
        return (InvoiceResponse) JSON.deserialize(res.getBody(), InvoiceResponse.class);
    }
}`,
    },
    realWorldApplication:
      'Never perform outbound callouts directly inside a loop over records—batch IDs into a single bulk endpoint call whenever the external API supports it.',
    behindTheScenes:
      'Triggers cannot make synchronous callouts directly. To call an external API from a trigger, enqueue a `Queueable` implementing `Database.AllowsCallouts` (or publish a Platform Event).',
    limitsAndSecurity:
      'Maximum **100 callouts** per Apex transaction; cumulative timeout across all callouts in a transaction is **120 seconds**. Always URL-encode user-supplied path/query parameters.',
    commonMistakes: [
      'Hardcoding API keys or endpoints inside Apex classes instead of using Named Credentials.',
      'Forgetting `Database.AllowsCallouts` on Queueable or Batch Apex classes.',
    ],
    bestPractices: [
      'Wrap HTTP logic in a dedicated client class to simplify `HttpCalloutMock` testing.',
      'Use `EncodingUtil.urlEncode()` for dynamic query/path segments to prevent URL injection.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What are the per-transaction Apex limits for outbound HTTP callouts?',
        answer:
          'A single Apex transaction can make up to 100 callouts, with a maximum cumulative timeout of 120 seconds across all callouts (each individual request timeout can be set between 1 ms and 120,000 ms).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must you implement `HttpCalloutMock` in Apex unit tests?',
        answer:
          'Salesforce blocks real outbound HTTP callouts during Apex test execution for determinism and security. `Test.setMock(HttpCalloutMock.class, ...)` returns controlled fake responses so both success and error branches can be tested.',
      },
    ],
    handsOnExercise:
      'Write an `HttpCalloutMock` implementation for `BillingCalloutClient.fetchInvoice()` that tests both a `200 OK` JSON payload and a `503 Service Unavailable` failure.',
    knowledgeCheck: {
      question: 'Which interface must a `Queueable` Apex class implement to execute an outbound HTTP callout?',
      options: ['Database.Stateful', 'Database.AllowsCallouts', 'System.HttpCallable', 'Queueable.External'],
      correctIndex: 1,
      explanation:
        'A `Queueable` or `Batchable` class must explicitly implement `Database.AllowsCallouts` before Salesforce permits `Http.send()` inside its `execute()` method.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_restful_http.htm',
      ],
    },
  },
];

import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 14 — Completes Module 6 (Salesforce Security: 12 / 12).
 * Milestone: 6 / 10 Modules COMPLETE, 73 / 120 lessons (60.8%).
 */
export const BATCH_14_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'crud-fls-enforcement-patterns',
    moduleNumber: 6,
    title: 'CRUD & FLS Enforcement Patterns',
    summary:
      'Compare `WITH USER_MODE`, `AccessLevel.USER_MODE`, `Security.stripInaccessible()`, and `Schema.DescribeSObjectResult` checks for safe Apex.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Because Apex executes in system mode by default, developers must explicitly enforce **object CRUD** and **Field-Level Security (FLS)** using `WITH USER_MODE` (SOQL), `as user` / `AccessLevel.USER_MODE` (DML), `Security.stripInaccessible()`, or explicit `Schema` describe checks.',
    whyNeeded:
      'Standard UI pages enforce CRUD/FLS automatically, but custom LWCs, `@RestResource` endpoints, and Visualforce controllers expose restricted fields unless Apex enforces them explicitly.',
    businessUseCase:
      'An external REST API returns Account records via `Security.stripInaccessible(AccessType.READABLE, records)` so restricted financial fields are dropped cleanly without leaking values or crashing.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose strict failure vs. graceful field stripping',
        explanation:
          'Use `WITH USER_MODE` / `as user` to reject unauthorized operations outright; use `stripInaccessible()` to omit restricted fields gracefully.',
      },
      {
        stepNumber: 2,
        title: 'Never rely solely on `with sharing`',
        explanation:
          '`with sharing` enforces ONLY record-level sharing—never CRUD or FLS.',
      },
      {
        stepNumber: 3,
        title: 'Test with restricted `System.runAs()` personas',
        explanation:
          'Verify negative access paths in unit tests.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Graceful FLS Stripping with Security.stripInaccessible',
      source: `public with sharing class AccountExportService {
    public static List<Account> getSafeAccounts() {
        List<Account> raw = [SELECT Id, Name, AnnualRevenue FROM Account LIMIT 50];
        SObjectAccessDecision decision = Security.stripInaccessible(
            AccessType.READABLE,
            raw
        );
        return decision.getRecords();
    }
}`,
    },
    realWorldApplication:
      'Inspect `decision.getRemovedFields()` when logging partial field denials for security audit diagnostics.',
    behindTheScenes:
      '`Security.stripInaccessible()` works seamlessly with `READABLE`, `CREATABLE`, `UPDATABLE`, and `UPSERTABLE` access types.',
    limitsAndSecurity:
      'Remember that `stripInaccessible()` does NOT enforce record-level sharing by itself—pair it with `with sharing` on the class!',
    commonMistakes: [
      'Assuming `with sharing` enforces CRUD and FLS.',
      'Checking only `isAccessible()` on the object while ignoring FLS on queried fields.',
    ],
    bestPractices: [
      'Default to `WITH USER_MODE` and `as user` DML for new Apex.',
      'Use `stripInaccessible()` for graceful partial API responses.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you use `Security.stripInaccessible()` instead of `WITH USER_MODE`?',
        answer:
          'When you want to drop unauthorized fields and still return/process permitted fields rather than aborting with a `QueryException` or `DmlException`.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Does `Security.stripInaccessible()` enforce record-level sharing?',
        answer:
          'No—it enforces CRUD and FLS only. Always pair it with `with sharing` on the Apex class to enforce record-level sharing.',
      },
    ],
    handsOnExercise:
      'Refactor an unprotected `SELECT Id, Name, AnnualRevenue FROM Account` method to use `Security.stripInaccessible(AccessType.READABLE, raw)` and assert `getRemovedFields()`.',
    knowledgeCheck: {
      question: 'Which `AccessType` enum value strips fields a user cannot read in `Security.stripInaccessible`?',
      options: ['AccessType.VIEW', 'AccessType.READABLE', 'AccessType.SELECT', 'AccessType.VISIBLE'],
      correctIndex: 1,
      explanation:
        'Use `AccessType.READABLE` for read queries, `CREATABLE` for inserts, `UPDATABLE` for updates, and `UPSERTABLE` for upserts.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_with_security_stripInaccessible.htm',
      ],
    },
  },
  {
    slug: 'apex-sharing-execution-context',
    moduleNumber: 6,
    title: 'with sharing, without sharing & inherited sharing',
    summary:
      'Control Apex record-level sharing intentionally across controllers, services, selectors, and controlled system utilities.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'Apex classes declare one of three sharing keywords: **`with sharing`** (enforces running user’s record-level sharing), **`without sharing`** (bypasses record-level sharing), or **`inherited sharing`** (adopts the caller’s sharing mode, defaulting to `with sharing` when invoked directly as an entry point).',
    whyNeeded:
      'Reusable service/selector classes often need to work safely for user-facing LWCs *and* cleanly for controlled backend system utilities without duplicating code.',
    businessUseCase:
      'An `AccountSelector` class uses `inherited sharing`: when called from an LWC controller it enforces sharing strictly, and when called from a nightly `without sharing` reconciliation batch it accesses all org rows.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Declare sharing explicitly on EVERY class',
        explanation:
          'Omitting the keyword defaults to caller context—except as an entry point where it silently runs `without sharing`!',
      },
      {
        stepNumber: 2,
        title: 'Use `inherited sharing` on shared services/selectors',
        explanation:
          'Safest default for AppExchange and enterprise utility layers.',
      },
      {
        stepNumber: 3,
        title: 'Isolate `without sharing` inside tiny audited helper classes',
        explanation:
          'Never mark an entire user-facing controller `without sharing`.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Reusable Selector with inherited sharing',
      source: `public inherited sharing class AccountSelector {
    public static List<Account> selectByIds(Set<Id> ids) {
        return [SELECT Id, Name FROM Account WHERE Id IN :ids WITH USER_MODE];
    }
}`,
    },
    realWorldApplication:
      'AppExchange Security Reviews flag every class missing a sharing declaration or marked `without sharing` without justification.',
    behindTheScenes:
      'When Class A (`with sharing`) calls Class B (no keyword), Class B inherits `with sharing`; when Class B is called as a top-level entry point, it runs `without sharing` unless marked `inherited sharing`.',
    limitsAndSecurity:
      'Repeating the core rule: **none** of these three keywords enforces CRUD or FLS by itself—always pair with `WITH USER_MODE` / `as user` / `stripInaccessible()`.',
    commonMistakes: [
      'Omitting any sharing keyword on top-level controllers.',
      'Assuming `with sharing` enforces CRUD and FLS.',
      'Marking a giant controller `without sharing` to bypass one narrow lookup.',
    ],
    bestPractices: [
      'Always declare `with sharing`, `without sharing`, or `inherited sharing` explicitly.',
      'Prefer `inherited sharing` on reusable selector and service classes.',
      'Document a security justification for every `without sharing` class.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How does `inherited sharing` behave when invoked directly as an entry point (e.g., from an LWC)?',
        answer:
          'It defaults securely to **`with sharing`** when invoked directly as an entry point.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should `without sharing` classes be kept small and isolated?',
        answer:
          'To minimize the blast radius of bypassing record-level sharing and make security audits straightforward.',
      },
    ],
    handsOnExercise:
      'Refactor a class with no sharing keyword into `inherited sharing` and explain what happens when called by an LWC vs. a `without sharing` batch helper.',
    knowledgeCheck: {
      question: 'What happens when a class with NO sharing keyword is invoked directly as a top-level entry point?',
      options: [
        'It fails to compile',
        'It runs in `without sharing` mode',
        'It runs in `with sharing` mode',
        'It disables Apex execution',
      ],
      correctIndex: 1,
      explanation:
        'A class without an explicit sharing keyword runs `without sharing` when invoked directly—use `inherited sharing` instead.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_keywords_sharing.htm',
      ],
    },
  },
  {
    slug: 'secure-soql-dml-injection',
    moduleNumber: 6,
    title: 'Secure SOQL, Bind Variables & Injection Prevention',
    summary:
      'Eliminate SOQL and SOSL injection vulnerabilities using static bind variables, `Database.queryWithBinds()`, and strict identifier allowlists.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'SOQL injection happens when untrusted user input is concatenated directly into a dynamic SOQL string (`Database.query(\'... WHERE Name = \\\'\' + userInput + \'\\\'\')`), allowing an attacker to alter query logic (`\' OR Name != \'`).',
    whyNeeded:
      'A single injection vulnerability in a public Experience Cloud controller or REST API can expose an entire customer table.',
    businessUseCase:
      'A searchable Account directory allows sorting by user-selected columns. It validates `sortField` against a strict `Set<String>` allowlist and passes the search term via `:pattern` bind map in `Database.queryWithBinds()`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Prefer static SOQL with `:bindVar`',
        explanation:
          'Static SOQL automatically prevents injection in `WHERE` filter values.',
      },
      {
        stepNumber: 2,
        title: 'Use `Database.queryWithBinds()` for dynamic queries',
        explanation:
          'Keep runtime values in a `Map<String, Object>` bind dictionary.',
      },
      {
        stepNumber: 3,
        title: 'Allowlist dynamic field/object/ORDER BY names',
        explanation:
          'Never concatenate untrusted field names, object names, or sort directions into a query string.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Preventing SOQL Injection with Allowlist + queryWithBinds',
      source: `public with sharing class SafeSearchController {
    private static final Set<String> ALLOWED_SORTS = new Set<String>{ 'Name', 'CreatedDate' };

    public static List<Account> search(String keyword, String sortBy) {
        String safeSort = ALLOWED_SORTS.contains(sortBy) ? sortBy : 'Name';
        String soql = 'SELECT Id, Name FROM Account WHERE Name LIKE :pattern WITH USER_MODE ORDER BY ' + safeSort + ' LIMIT 25';
        return Database.queryWithBinds(soql, new Map<String, Object>{ 'pattern' => keyword + '%' }, AccessLevel.USER_MODE);
    }
}`,
    },
    realWorldApplication:
      'Static analyzers like **Salesforce Code Analyzer / PMD** catch dynamic SOQL concatenation automatically inside CI pull requests.',
    behindTheScenes:
      'Bind variables keep query syntax and user data strictly separated so quotes or `OR` clauses inside input are always treated as literal text.',
    limitsAndSecurity:
      'Combine injection defenses with `WITH USER_MODE` / `AccessLevel.USER_MODE` so even valid inputs respect CRUD, FLS, and sharing.',
    commonMistakes: [
      'Concatenating `userInput` directly inside `Database.query(...)`.',
      'Applying `String.escapeSingleQuotes()` to dynamic `ORDER BY` field names (use an allowlist instead!).',
    ],
    bestPractices: [
      'Default to static SOQL whenever possible.',
      'Use `Database.queryWithBinds()` for dynamic filter values.',
      'Allowlist every dynamic object, field, and sort keyword.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the single most effective fix for SOQL injection in dynamic queries?',
        answer:
          'Bind variables (`Database.queryWithBinds()` / `:var`) for filter values and strict allowlists for dynamic object/field/`ORDER BY` identifiers.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Does `String.escapeSingleQuotes()` protect dynamic `ORDER BY` field names?',
        answer:
          'No! Use a strict `Set<String>` allowlist or `Schema` describe validation for any dynamic identifier.',
      },
    ],
    handsOnExercise:
      'Fix a vulnerable dynamic query accepting `city` and `sortDir` so it uses `queryWithBinds` and strict allowlisting.',
    knowledgeCheck: {
      question: 'How should you safely validate a user-supplied `ORDER BY` column name in dynamic SOQL?',
      options: [
        'Wrap it in single quotes',
        'Check it against a strict allowlist (`Set<String>`)',
        'Base64-encode it',
        'Pass it without checks inside `with sharing`',
      ],
      correctIndex: 1,
      explanation:
        'Only an explicit allowlist guarantees dynamic identifiers like `ORDER BY` columns cannot alter query structure.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/pages_security_tips_soql_injection.htm',
      ],
    },
  },
  {
    slug: 'salesforce-oauth-external-client-apps',
    moduleNumber: 6,
    title: 'OAuth 2.0, Connected Apps & External Client Apps',
    summary:
      'Understand modern Salesforce OAuth 2.0 flows (Web Server + PKCE, JWT Bearer, Client Credentials), least-privilege scopes, and External Client Apps.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    simulationSceneId: 'oauth-sequence',
    conceptDefinition:
      'Salesforce uses **OAuth 2.0** to authorize external applications without sharing user passwords. New orgs increasingly configure **External Client Apps** (alongside traditional **Connected Apps**) with strict least-privilege scopes, PKCE `S256`, and token revocation.',
    whyNeeded:
      'Storing raw Salesforce usernames and passwords inside third-party tools violates modern security standards and breaks immediately when MFA is enabled.',
    businessUseCase:
      'This very Academy platform connects optional learner Developer Edition orgs using **OAuth 2.0 Web Server Flow + PKCE (`S256`)**, encrypting tokens server-side with AES-256-GCM and never exposing tokens to the browser.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Choose the right OAuth flow',
        explanation:
          'Interactive user web app → Web Server Flow + PKCE. Headless server-to-server → JWT Bearer Flow or Client Credentials Flow.',
      },
      {
        stepNumber: 2,
        title: 'Request least-privilege scopes only',
        explanation:
          'Avoid `full` when `api refresh_token openid` covers the required REST operations.',
      },
      {
        stepNumber: 3,
        title: 'Validate `state`, redirect URI & revoke on disconnect',
        explanation:
          'Protect against CSRF with single-use hashed `state` and call `/services/oauth2/revoke` on disconnect.',
      },
    ],
    realWorldApplication:
      'Explore the interactive **OAuth Sequence** animation under `/simulations` to trace browser redirect, `state` check, PKCE code exchange, and token refresh.',
    behindTheScenes:
      'PKCE binds the authorization code to a server-held `code_verifier` via SHA-256 `code_challenge`, preventing authorization code interception attacks.',
    limitsAndSecurity:
      'Never send OAuth access tokens, refresh tokens, or Client Secrets to frontend browser code—always keep token exchange and encrypted storage server-side.',
    commonMistakes: [
      'Requesting broad `full` OAuth scope unnecessarily.',
      'Skipping `state` validation on the OAuth callback endpoint.',
      'Storing unencrypted refresh tokens in browser `localStorage`.',
    ],
    bestPractices: [
      'Prefer External Client Apps for new integrations where supported.',
      'Always enable PKCE (`S256`) and server-side token encryption.',
      'Implement token revocation (`/services/oauth2/revoke`) and audit logging.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which OAuth 2.0 flow should you use for a headless backend integration with no interactive user login?',
        answer:
          'JWT Bearer Flow (certificate-signed) or Client Credentials Flow (bound to a dedicated integration user).',
      },
      {
        difficulty: 'ADVANCED',
        question: 'What attack does PKCE (`code_challenge` / `code_verifier`) prevent?',
        answer:
          'Authorization code interception attacks—even if an attacker captures the authorization `code`, they cannot exchange it without the secret `code_verifier`.',
      },
    ],
    handsOnExercise:
      'Trace the exact sequence of requests between Browser, Backend API, and Salesforce `/services/oauth2/authorize` → `/token` → `/revoke`.',
    knowledgeCheck: {
      question: 'Which parameter protects an OAuth 2.0 callback against CSRF attacks?',
      options: ['scope', 'state', 'grant_type', 'response_type'],
      correctIndex: 1,
      explanation:
        'A cryptographically random, single-use `state` token verified on callback prevents CSRF attacks.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.remoteaccess_oauth_web_server_flow.htm',
      ],
    },
  },
  {
    slug: 'enterprise-security-architecture',
    moduleNumber: 6,
    title: 'Enterprise Security Audits & Least-Privilege Design',
    summary:
      'Run periodic Salesforce security audits using Health Check, Setup Audit Trail, Event Monitoring concepts, and automated static security scans.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Enterprise security is an ongoing discipline—combining **Salesforce Security Health Check**, **Setup Audit Trail** reviews, **automated static analysis** (PMD / Code Analyzer), quarterly permission reviews, and strict incident response playbooks.',
    whyNeeded:
      'Even well-architected orgs drift over time as temporary admin permissions, relaxed OWD settings, and unreviewed Connected Apps accumulate.',
    businessUseCase:
      'Ahead of a SOC 2 audit, the security team reviews Health Check score (>85%), exports Setup Audit Trail changes for privileged perms, and revokes unused Connected App tokens.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run Security Health Check & baseline high-risk settings',
        explanation:
          'Tighten session timeouts, password policies, MFA, and clickjack protection.',
      },
      {
        stepNumber: 2,
        title: 'Audit privileged permissions & Guest Users',
        explanation:
          'Review every assignment of `Modify All Data`, `View All Data`, and external Guest User object access.',
      },
      {
        stepNumber: 3,
        title: 'Gate code changes with static analysis in CI',
        explanation:
          'Run Salesforce Code Analyzer / PMD on every PR to catch SOQL injection and missing CRUD/FLS before merge.',
      },
    ],
    realWorldApplication:
      'Setup Audit Trail tracks metadata and permission changes for 180 days inside Salesforce—archive logs externally for longer compliance retention.',
    behindTheScenes:
      'Continuous automated gates in Git prevent regressions far more reliably than manual once-a-year security spreadsheets.',
    limitsAndSecurity:
      'Treat `System Administrator` accounts as high-value targets—keep the count small, require phishing-resistant MFA, and never use them as shared integration logins.',
    commonMistakes: [
      'Sharing a single generic System Admin login across multiple developers or integrations.',
      'Skipping quarterly reviews of inactive users and Connected App OAuth tokens.',
    ],
    bestPractices: [
      'Use a dedicated least-privilege Integration User for external APIs.',
      'Keep Security Health Check score >= 85% and review changes monthly.',
      'Automate PMD / Code Analyzer security rules in CI/CD.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which native Setup tool gives a single score summarizing your org’s security settings against Salesforce baseline standards?',
        answer:
          'Salesforce **Security Health Check**.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why should integrations use a dedicated Integration User instead of a human admin’s account?',
        answer:
          'Least privilege, clean audit attribution, zero breakage when employees leave, and dedicated API/security policies.',
      },
    ],
    handsOnExercise:
      'Draft a 5-point quarterly Salesforce security audit checklist covering Health Check, privileged perms, OWD/Guest access, Connected Apps, and Setup Audit Trail.',
    knowledgeCheck: {
      question: 'Which Setup log records configuration and permission changes made by admins over the past 180 days?',
      options: ['Debug Log', 'Setup Audit Trail', 'AsyncApexJob', 'CronTrigger'],
      correctIndex: 1,
      explanation:
        'Setup Audit Trail tracks admin configuration, security, and permission changes for up to 180 days.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.security_health_check.htm',
      ],
    },
  },
];

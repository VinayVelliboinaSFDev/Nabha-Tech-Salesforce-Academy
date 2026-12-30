import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 4 — Completes Module 1 (Salesforce Fundamentals: 12 / 12).
 * Total honest authored count after Batch 4: 19 / 120.
 */
export const BATCH_4_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'reports-dashboards-basics',
    moduleNumber: 1,
    title: 'Reports, Report Types & Dashboards',
    summary:
      'Build Tabular, Summary, Matrix, and Joined reports on Custom Report Types and visualize KPIs cleanly with Lightning Dashboards.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce Reports query live CRM records through a Report Type (defining which primary and related objects/fields are available) and present them in four formats: Tabular, Summary, Matrix, and Joined. Dashboards visualize report outputs as charts, gauges, and metric cards.',
    whyNeeded:
      'Business leaders rely on real-time pipeline, SLA, and revenue metrics without exporting spreadsheets or writing custom SQL queries.',
    businessUseCase:
      'A VP of Sales tracks quarterly Closed Won revenue grouped by Region and Stage in a Matrix report feeding an executive Dashboard refreshed daily.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Select or build the Report Type',
        explanation:
          'Standard Report Types work for simple relationships; use Custom Report Types for left outer joins ("with or without related records") or custom field layouts.',
      },
      {
        stepNumber: 2,
        title: 'Choose format & apply selective filters',
        explanation:
          'Pick Summary/Matrix to unlock Dashboard charts, and filter by indexed date/owner fields for fast execution.',
      },
      {
        stepNumber: 3,
        title: 'Configure Dashboard running user & folder sharing',
        explanation:
          'Choose "Run as specified user" for team-wide KPIs or "Run as logged-in user" (Dynamic Dashboard) so each rep sees only records they have sharing access to.',
      },
    ],
    realWorldApplication:
      'Dynamic Dashboards prevent accidentally exposing another region’s confidential pipeline while letting every manager share a single dashboard definition.',
    behindTheScenes:
      'Every report respects CRUD, FLS, and Record-Level Sharing of the running user. A dashboard caches its last refresh snapshot; viewers without access to a Dynamic Dashboard’s underlying rows see only their allowed slice.',
    limitsAndSecurity:
      'Reports display up to 2,000 rows in the browser UI (export for larger sets). Dynamic Dashboards are limited by Salesforce edition (e.g., 5 in Enterprise, 10 in Unlimited). Always audit "Run as specified user" dashboards for unintended data exposure.',
    commonMistakes: [
      'Trying to build a Dashboard chart from a plain Tabular report without row limit or grouping.',
      'Sharing a "Run as Admin" Dashboard with junior reps and leaking restricted revenue data.',
      'Omitting date filters on high-volume objects, causing slow or timed-out reports.',
    ],
    bestPractices: [
      'Organize reports into role-based folders with least-privilege sharing.',
      'Use Custom Report Types with descriptive names and only relevant fields.',
      'Add date filters on indexed fields (`CreatedDate`, `CloseDate`) for performance.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What are the four Salesforce report formats?',
        answer:
          'Tabular (flat rows), Summary (grouped by rows), Matrix (grouped by rows and columns), and Joined (multiple report blocks side-by-side).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is a Dynamic Dashboard and what is its security benefit?',
        answer:
          'A Dynamic Dashboard runs as the logged-in user rather than a single static running user, ensuring every viewer sees only the records permitted by their own CRUD, FLS, and Sharing rules.',
      },
    ],
    handsOnExercise:
      'Design an Opportunity Pipeline Matrix report grouped by `StageName` (rows) and `CloseDate` quarter (columns) and explain whether to configure its Dashboard as static or dynamic for regional managers.',
    knowledgeCheck: {
      question: 'Which Report Type capability lets you query Accounts with OR without related Opportunities?',
      options: [
        'Tabular grouping',
        'Custom Report Type ("A with or without B")',
        'Dynamic Dashboard filter',
        'Cross-object formula',
      ],
      correctIndex: 1,
      explanation:
        'A Custom Report Type lets you choose the "each A record may or may not have related B records" (left outer join) relationship.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.reports_overview.htm',
      ],
    },
  },
  {
    slug: 'profiles-permission-sets-intro',
    moduleNumber: 1,
    title: 'Profiles, Permission Sets & Permission Set Groups',
    summary:
      'Adopt Salesforce’s modern permission architecture: minimal base Profiles, additive Permission Sets, and persona-based Permission Set Groups with Muting.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'A Profile assigns mandatory baseline settings to a user (every user has exactly one Profile). Permission Sets are additive collections of permissions (CRUD, FLS, Apex, tabs, custom permissions) layered on top. Permission Set Groups bundle multiple Permission Sets for a job persona and support Muting Permission Sets to subtract specific permissions cleanly.',
    whyNeeded:
      'Cloning Profiles for every team combination creates "Profile sprawl" (dozens of fragile Profiles that are hard to audit). Permission Set Groups make access modular, auditable, and easy to maintain.',
    businessUseCase:
      'Instead of 25 separate Sales Profiles, an org uses one minimal `Minimum Access - Sales` Profile plus a `Regional Sales Rep` Permission Set Group combining Core CRM, Quotes, and Forecasting Permission Sets.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Keep base Profiles minimal',
        explanation:
          'Put only baseline login/session settings and universally required defaults on the Profile.',
      },
      {
        stepNumber: 2,
        title: 'Group functional access in Permission Sets',
        explanation:
          'Create focused Permission Sets by capability (e.g., `Manage_Quotes`, `View_Billing_Fields`).',
      },
      {
        stepNumber: 3,
        title: 'Compose personas with Permission Set Groups',
        explanation:
          'Bundle capability Permission Sets into role groups and mute exceptions using a Muting Permission Set.',
      },
    ],
    realWorldApplication:
      'Salesforce has announced the end-of-life path for permissions on Profiles (migrating toward Permission Sets & Permission Set Groups as the primary model for object/field permissions).',
    behindTheScenes:
      'Effective CRUD/FLS for a user is the **union** of their Profile permissions plus all assigned Permission Sets / Permission Set Groups (minus any muted permissions inside a group). Remember: these control CRUD/FLS—**never** record-level row sharing.',
    limitsAndSecurity:
      'Profiles and Permission Sets grant object/field access only; pair them with OWD, Role Hierarchy, and Sharing Rules for row-level access. Always audit "Modify All Data" and "View All Data" assignments.',
    commonMistakes: [
      'Cloning Profiles every time one user needs a single extra field permission.',
      'Assuming removing a Permission Set removes a permission still granted by the user’s Profile.',
      'Confusing CRUD/FLS Permission Sets with Record-Level Sharing rules.',
    ],
    bestPractices: [
      'Follow least-privilege access using a minimal base Profile + Permission Set Groups.',
      'Use Muting Permission Sets rather than cloning entire groups for minor exclusions.',
      'Name Permission Sets clearly by capability or business persona.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How many Profiles can a single Salesforce user have, and how many Permission Sets?',
        answer:
          'Every user has exactly ONE Profile, and can be assigned multiple additive Permission Sets and Permission Set Groups.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What problem does a Muting Permission Set solve?',
        answer:
          'Inside a Permission Set Group, a Muting Permission Set lets you suppress specific permissions inherited from a bundled Permission Set for that persona without cloning the underlying Permission Set.',
      },
    ],
    handsOnExercise:
      'Refactor 3 overlapping Sales Profiles (`US Sales`, `EU Sales`, `Sales Manager`) into 1 minimal base Profile, reusable capability Permission Sets, and Permission Set Groups.',
    knowledgeCheck: {
      question: 'Which statement about Profiles and Permission Sets is accurate?',
      options: [
        'Permission Sets can restrict permissions granted by a Profile.',
        'A user can hold multiple Profiles at the same time.',
        'Permission Sets are additive layers on top of a user’s single Profile.',
        'Profiles automatically control record-level ownership sharing.',
      ],
      correctIndex: 2,
      explanation:
        'A user always has one Profile; Permission Sets add permissions on top of it (only Muting Permission Sets inside a Permission Set Group subtract permissions within that group).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.perm_set_groups.htm',
      ],
    },
  },
  {
    slug: 'case-management-service-cloud',
    moduleNumber: 1,
    title: 'Service Cloud Case Management Basics',
    summary:
      'Understand the end-to-end Case lifecycle: Web/Email-to-Case intake, Assignment Rules, Queues, Auto-Response, Escalation Rules, and Milestones.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Service Cloud tracks customer support issues on the `Case` object. Automated intake (Email-to-Case, Web-to-Case), Assignment Rules, Queues, Auto-Response Rules, and Escalation Rules work together to route issues to the right agents and enforce SLA timelines.',
    whyNeeded:
      'High-volume support teams cannot manually triage hundreds of incoming tickets per hour without dropping urgent outages or breaching customer SLAs.',
    businessUseCase:
      'A SaaS support desk routes `Severity 1` Cases from Enterprise customers straight to a `Tier-2 Escalations` Queue and automatically escalates any ticket unresolved after 4 hours.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Capture ticket via Email-to-Case / Web-to-Case',
        explanation:
          'Automatically create a `Case` linked to the matching Contact/Account where possible.',
      },
      {
        stepNumber: 2,
        title: 'Run Case Assignment & Auto-Response Rules',
        explanation:
          'Only **one** Assignment Rule can be active per object; the first matching rule entry assigns the Queue or Owner and sends an acknowledgment email.',
      },
      {
        stepNumber: 3,
        title: 'Monitor SLA via Escalation Rules / Entitlements',
        explanation:
          'Reassign or notify managers automatically when age thresholds pass without closure.',
      },
    ],
    realWorldApplication:
      'Remember that `Email-to-Case` threads replies back onto the existing Case using thread tokens/Email headers instead of creating duplicate tickets.',
    behindTheScenes:
      'In the Save Order of Execution, Case Assignment Rules and Auto-Response Rules run **after** `after` triggers and before Escalation Rules and database commit.',
    limitsAndSecurity:
      'Default Web-to-Case limit is 5,000 cases per 24-hour period (configurable/increaseable). Protect support portals from spam with reCAPTCHA and validate Queue membership for record visibility.',
    commonMistakes: [
      'Creating two active Case Assignment Rules (Salesforce allows only one active rule per object).',
      'Forgetting to add agents as members of a newly created Case Queue.',
      'Not verifying the `Case` Owner change order relative to `after insert` triggers.',
    ],
    bestPractices: [
      'Keep Assignment Rule entries ordered from most specific to fallback default.',
      'Use Entitlement Processes & Milestones for strict contractual SLAs.',
      'Configure clean Queue fallback for unmatched tickets so nothing is orphaned.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How many Case Assignment Rules can be active in a Salesforce org at once?',
        answer:
          'Only ONE Case Assignment Rule can be active at a time, though it can contain multiple ordered rule entries.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the difference between a Case Queue and a Public Group?',
        answer:
          'A Queue can *own* records (like unassigned Cases or Leads) so eligible members can claim them. A Public Group cannot own records; it is used for sharing rules, folder access, and list view visibility.',
      },
    ],
    handsOnExercise:
      'Design a 4-entry Case Assignment Rule covering `Severity 1 Enterprise`, `Billing`, `Technical Support`, and a catch-all Queue.',
    knowledgeCheck: {
      question: 'Which feature can actually own unassigned Case records?',
      options: ['Public Group', 'Case Queue', 'Sharing Rule', 'Permission Set Group'],
      correctIndex: 1,
      explanation:
        'A Queue can be assigned as the Owner of supported objects like Cases and Leads until an agent accepts the record.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.cases_intro.htm',
      ],
    },
  },
  {
    slug: 'appexchange-managed-packages',
    moduleNumber: 1,
    title: 'AppExchange & Managed vs Unmanaged Packages',
    summary:
      'Understand when to buy vs. build using AppExchange, and compare Managed Packages, Unmanaged Packages, and Unlocked Packages.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'AppExchange is Salesforce’s enterprise marketplace for pre-built apps and components. Packages bundle metadata for distribution: **Managed Packages** (ISV-distributed, namespaced, upgradeable, IP-protected code), **Unmanaged Packages** (open templates, no upgrades, editable source), and **Unlocked Packages** (source-driven internal modularization with upgrades).',
    whyNeeded:
      'Teams save months of engineering effort by installing vetted solutions for e-signatures, CPQ, or backup instead of building commodity features from scratch.',
    businessUseCase:
      'An enterprise installs DocuSign (Managed Package) from AppExchange, while organizing its own internal CRM code into modular Unlocked Packages maintained in Git.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Evaluate build vs. buy',
        explanation:
          'Compare total cost of ownership, security review status, licensing, and native Salesforce fit.',
      },
      {
        stepNumber: 2,
        title: 'Install in a Sandbox first',
        explanation:
          'Always validate managed packages against existing triggers, Flows, and governor-limit budgets before installing in Production.',
      },
      {
        stepNumber: 3,
        title: 'Plan namespace & upgrade strategy',
        explanation:
          'Verify how the package’s namespace affects API names and whether its Apex runs inside its own governor-limit namespace.',
      },
    ],
    realWorldApplication:
      'Managed packages that pass Salesforce’s AppExchange Security Review get their own separate namespace prefix and some separate per-package governor-limit considerations.',
    behindTheScenes:
      'Managed packages use a unique namespace prefix (`pkg__Field__c`), hide proprietary Apex source from subscribers, and support seamless push upgrades without overwriting subscriber customizations.',
    limitsAndSecurity:
      'Always verify whether an AppExchange package is **Salesforce Security Reviewed** and check whether installing it grants access to "Install for Admins Only" (recommended) vs. "All Users".',
    commonMistakes: [
      'Installing an AppExchange package directly into Production without Sandbox testing.',
      'Selecting "Install for All Users" blindly instead of "Install for Admins Only".',
      'Using Unmanaged Packages for internal multi-team code that needs upgrades.',
    ],
    bestPractices: [
      'Install into a Sandbox with "Admins Only" and assign access via Permission Sets.',
      'Use Unlocked Packages (2GP) for internal enterprise modularization.',
      'Review package release notes and limits impact before upgrading.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the key difference between a Managed Package and an Unmanaged Package?',
        answer:
          'Managed Packages have a namespace, protect IP (hidden Apex code), and support seamless upgrades—ideal for ISVs. Unmanaged Packages expose editable source and cannot be upgraded—ideal for open templates.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you normally choose "Install for Admins Only" when installing a package?',
        answer:
          'It enforces least privilege so you can test and selectively roll out permissions via Permission Sets instead of exposing new objects/apps to every user immediately.',
      },
    ],
    handsOnExercise:
      'Compare Managed, Unmanaged, and Unlocked Packages across four criteria: upgradeability, source visibility, namespace requirement, and ideal use case.',
    knowledgeCheck: {
      question: 'Which package type is best for an internal enterprise team modularizing its own org metadata with upgrade support?',
      options: ['Unmanaged Package', 'Unlocked Package', 'Change Set', 'Static Resource'],
      correctIndex: 1,
      explanation:
        'Unlocked Packages (2GP) are built for internal teams to version, install, and upgrade cohesive modules of org metadata.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_unlocked_pkg_intro.htm',
      ],
    },
  },
  {
    slug: 'declarative-vs-code-framework',
    moduleNumber: 1,
    title: 'Decision Framework: Admin Config vs Apex',
    summary:
      'Master a practical architect framework for choosing between declarative tools (Formula, Validation Rule, Flow) and programmatic code (Apex, LWC).',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce provides both declarative (clicks: Formulas, Validation Rules, Roll-Up Summaries, Flow Builder) and programmatic (code: Apex, Triggers, LWC) tools. Great architects choose the **right tool for the requirement**, balancing maintainability, bulk performance, complexity, testing, and total cost of ownership.',
    whyNeeded:
      'Over-engineering simple field defaults in Apex wastes developer time, while forcing complex multi-object transaction orchestration into giant Flows creates unmaintainable spaghetti.',
    businessUseCase:
      'A team implements simple `Account.Tier__c` tagging in a Before-Save Flow, customer validation in Validation Rules, and a high-volume 50,000-row ERP sync engine in Batch Apex + Queueable Finalizers.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Check native declarative features first',
        explanation:
          'Formula fields, Roll-Up Summaries, Validation Rules, and Matching Rules require zero code and run with minimal overhead.',
      },
      {
        stepNumber: 2,
        title: 'Evaluate Flow Builder for guided UI & simple automation',
        explanation:
          'Use Screen Flows for guided wizards and Before/After-Save Flows for straightforward record automation.',
      },
      {
        stepNumber: 3,
        title: 'Move to Apex/LWC for complexity, scale, or strict CI/CD testing',
        explanation:
          'Use Apex when you need Maps/Sets, recursion control, complex callouts, high-volume batching, or rich unit tests.',
      },
    ],
    realWorldApplication:
      'Avoid mixing multiple heavy Flows and Apex triggers mutating the same fields on the same object without a clear ownership matrix.',
    behindTheScenes:
      'Before-Save Flows execute faster than After-Save Flows because they avoid an extra DML commit. However, compiled Apex outperforms complex Flows in CPU time when processing thousands of records with nested collection lookups.',
    limitsAndSecurity:
      'Both Flows and Apex share the **exact same per-transaction governor limits** (100 SOQL, 150 DML, 10s sync CPU). Choosing "clicks" does not bypass governor limits.',
    commonMistakes: [
      'Dogmatically insisting "100% Flow" or "100% Apex" regardless of the problem.',
      'Assuming Flow interviews do not consume the same SOQL/DML governor limits as Apex.',
      'Putting complex nested Loops and Get Records inside a single Flow instead of a bulkified Apex action.',
    ],
    bestPractices: [
      'Document your org’s automation ownership matrix (which object uses Flow vs. Apex).',
      'Use Invocable Apex (`@InvocableMethod`) to bridge admin-managed Flows with complex backend logic.',
      'Keep both Flows and Apex bulk-safe and covered by automated tests.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Do Salesforce Flows bypass Apex governor limits?',
        answer:
          'No. Flows and Apex share the exact same per-transaction governor limits (such as 100 SOQL queries, 150 DML statements, and 10,000 ms synchronous CPU time).',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Give three concrete signals that a requirement belongs in Apex rather than Flow.',
        answer:
          'Need for Map/Set O(1) lookups across large collections, complex error recovery/retry orchestration (e.g., Queueable Finalizers), or high-volume batch processing (millions of rows via `Database.QueryLocator`).',
      },
    ],
    handsOnExercise:
      'Classify 5 real requirements (discount validation, onboarding task creation, guided quote wizard, 2M-row invoice archival, and real-time Stripe webhook receiver) as Config, Flow, or Apex with justification.',
    knowledgeCheck: {
      question: 'Which approach bridges an admin-friendly Flow with complex bulkified backend logic?',
      options: [
        'Workflow Rule outbound message',
        'Invocable Apex (`@InvocableMethod`)',
        'Dynamic Dashboard filter',
        'Page Layout override',
      ],
      correctIndex: 1,
      explanation:
        'An `@InvocableMethod` exposes reusable, bulkified Apex logic directly as a declarative Action inside Flow Builder.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://architect.salesforce.com/design/decision-guides/trigger-automation',
      ],
    },
  },
];

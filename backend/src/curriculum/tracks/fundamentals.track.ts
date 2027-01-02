import type { TrackCourse } from './types';

export const SALESFORCE_FUNDAMENTALS_COURSE: TrackCourse = {
  slug: 'salesforce-fundamentals-apex-essentials',
  title: 'Salesforce Fundamentals',
  summary:
    'Learn multi-tenant org basics, sandboxes, record IDs, data modeling, permissions, reports, and Sales & Service Cloud overview.',
  description:
    'A clear beginner track organized into 3 ordered modules covering essential Salesforce platform concepts before writing Apex code.',
  level: 'BEGINNER',
  isPublicSample: true,
  sortOrder: 1,
  modules: [
    {
      slug: 'platform-foundations',
      title: '1. Platform & Org Basics',
      summary: 'Multi-tenant architecture, sandboxes, release cycles, and Salesforce Record IDs.',
      lessons: [
        {
          slug: 'multi-tenant-architecture-basics',
          title: 'Multi-Tenant Architecture',
          summary:
            'Understand how Salesforce shares cloud infrastructure across isolated customer orgs, uses metadata-driven execution, and enforces governor limits.',
          level: 'BEGINNER',
          estimatedMinutes: 15,
          isPublicSample: true,
          definition:
            'Multi-tenant architecture is a cloud software model where a single shared runtime and database platform serves many separate customer organizations (orgs) simultaneously while keeping each org’s data and configuration logically isolated by org ID.',
          simpleConcept:
            'Think of Salesforce like a modern apartment building. Every company gets a private, locked apartment (its Org), while everyone shares the building’s electricity, plumbing, security, and elevators (servers, database engines, and automatic upgrades). Governor limits act like circuit breakers that stop one apartment from knocking out power for the rest of the building.',
          businessUseCase:
            'When Salesforce ships a seasonal platform release, thousands of banks, retailers, and hospitals receive security patches and performance upgrades automatically with zero manual server maintenance, while strict tenant isolation prevents any customer from reading another customer’s records.',
          behindTheScenes:
            'Every custom object, field, page layout, and automation is stored as metadata inside the platform’s multitenant data dictionary rather than as separate physical database servers per customer. At runtime, the application server binds every query to your org’s unique Org ID.',
          limitsAndSecurity:
            'Because compute and database resources are shared, each transaction enforces governor limits (for example, synchronous Apex allows up to 100 SOQL queries and 150 DML statements). Tenant isolation is enforced by the platform kernel below your org’s sharing rules.',
          commonMistakes: [
            'Assuming your org runs on a dedicated physical database server without shared resource limits.',
            'Treating governor limits as inconvenient bugs instead of fairness guardrails for all tenants.',
          ],
          bestPractices: [
            'Design every query and update assuming shared compute, memory, and database capacity.',
            'Store configuration in metadata so platform upgrades apply cleanly without breaking custom deployments.',
          ],
          interviewQuestions: [
            {
              question: 'What is multi-tenant architecture in Salesforce?',
              answer:
                'Multiple customer orgs share the same underlying application servers, database infrastructure, and software code line while remaining completely isolated logically by their unique Org ID.',
            },
            {
              question: 'Why does Salesforce enforce governor limits?',
              answer:
                'Governor limits ensure no single org or poorly written transaction monopolizes shared CPU, memory, SOQL, or DML capacity, keeping performance predictable for every tenant on the platform.',
            },
          ],
          handsOnExercise:
            'Business requirement: Your operations lead asks why a bulk import of 500 Accounts must stay within per-transaction limits and whether upgrading a license removes shared platform limits. Write a 5-line explanation in Study Notes covering Org ID isolation, metadata storage, and why governor limits protect every tenant on the pod, verified by referencing at least two synchronous limits accurately.',
          officialReferences: [
            'https://architect.salesforce.com/fundamentals/platform-multitenant-architecture',
          ],
        },
        {
          slug: 'sandboxes-release-cycles',
          title: 'Orgs, Sandboxes & Three Annual Releases',
          summary:
            'Compare Developer, Developer Pro, Partial Copy, and Full Sandboxes alongside Spring, Summer, and Winter seasonal releases.',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: true,
          definition:
            'A Salesforce Sandbox is an isolated copy of a production org’s metadata (and optionally data) used for safe development, integration testing, and user acceptance testing. Production orgs receive three automatic seasonal releases per year: Spring, Summer, and Winter.',
          simpleConcept:
            'A Sandbox works like a rehearsal stage before opening night. Developers try changes, QA checks integrations, and business users test workflows without any risk of breaking live customer records in Production.',
          businessUseCase:
            'A 6-person CRM team uses Developer Sandboxes for individual work, a Partial Copy Sandbox for QA integration testing, and a Full Sandbox matching production scale for final UAT and seasonal preview regression checks.',
          behindTheScenes:
            'When Salesforce spins up a sandbox, it clones metadata, generates a distinct Org ID, routes logins through `test.salesforce.com`, and appends `.invalid` to user email addresses so tests cannot accidentally email real customers.',
          limitsAndSecurity:
            'Refresh cadences and storage vary by type: Developer (200 MB / 1 day), Developer Pro (1 GB / 1 day), Partial Copy (5 GB / 5 days), Full (full production data / 29 days). Mask PII in Partial and Full sandboxes before giving contractor access.',
          commonMistakes: [
            'Making unreviewed edits directly in Production instead of testing in a Sandbox first.',
            'Refreshing a sandbox before saving unpromoted configuration changes to version control.',
          ],
          bestPractices: [
            'Use Git as your single source of truth so sandboxes stay disposable and reproducible.',
            'Opt at least one sandbox into Sandbox Preview to test seasonal updates early.',
          ],
          interviewQuestions: [
            {
              question: 'Which Sandbox type copies full production data and has a 29-day refresh interval?',
              answer:
                'A Full Sandbox copies all production metadata and data (or a selected template) and can be refreshed once every 29 days.',
            },
            {
              question: 'Why does Salesforce append `.invalid` to user emails in a newly created sandbox?',
              answer:
                'To stop automated notifications, alerts, and test runs inside the sandbox from accidentally emailing real customers or employees.',
            },
          ],
          handsOnExercise:
            'Business requirement: A retail company has 4 developers, 2 QA testers, and 1 release manager preparing for the Winter release. In Study Notes, specify a 4-org promotion pipeline (Dev, QA, UAT, Production) stating the exact Sandbox type, login URL, refresh interval, and PII masking action for each non-production org.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.deploy_sandboxes_parent.htm',
          ],
        },
        {
          slug: 'salesforce-record-ids',
          title: 'Salesforce Record IDs (15 vs 18 Character)',
          summary:
            'Understand 3-character key prefixes, case-sensitive 15-character IDs, and case-insensitive-safe 18-character IDs for integrations.',
          level: 'BEGINNER',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition:
            'Every Salesforce record receives a unique identifier whose first three characters (the key prefix) identify its sObject type (such as `001` for Account, `003` for Contact, and `500` for Case). Salesforce represents IDs in either 15-character case-sensitive format or 18-character case-insensitive-safe format.',
          simpleConcept:
            'Think of a 15-character ID as a password where `a` and `A` are different records. Excel VLOOKUP ignores uppercase vs. lowercase and mixes them up. The 18-character ID adds 3 extra checksum letters at the end so spreadsheets and external databases never confuse two records.',
          businessUseCase:
            'A finance analyst joins 10,000 exported Account records in Excel using VLOOKUP before a migration. Switching from 15-character IDs to 18-character `CASESAFEID(Id)` prevents mismatched parent Account links.',
          behindTheScenes:
            'Salesforce divides the first 15 characters into three 5-character chunks. Each chunk’s uppercase positions form a 5-bit binary value mapped to an alphanumeric lookup table to generate the final 3 checksum characters.',
          limitsAndSecurity:
            'Never hardcode specific record IDs (like RecordType or Queue IDs) across sandboxes and production because IDs differ between orgs. Look them up dynamically by DeveloperName or API name.',
          commonMistakes: [
            'Using 15-character IDs inside Excel VLOOKUP or case-insensitive SQL joins.',
            'Hardcoding sandbox RecordType IDs inside formulas, Flows, or Apex code.',
          ],
          bestPractices: [
            'Always export and store 18-character IDs in external integrations and ETL pipelines.',
            'Use the `CASESAFEID(Id)` formula function when exposing 18-character IDs inside reports.',
          ],
          interviewQuestions: [
            {
              question: 'Why should integrations always store 18-character Salesforce IDs instead of 15-character IDs?',
              answer:
                'The 15-character ID is case-sensitive, so case-insensitive tools like Excel or SQL collations can match two different records as duplicates. The 18-character ID adds a 3-character checksum making it safe in case-insensitive systems.',
            },
            {
              question: 'What do the first three characters of a Salesforce Record ID indicate?',
              answer:
                'They form the object key prefix identifying the sObject type—for example `001` for Account, `003` for Contact, `006` for Opportunity, and `500` for Case.',
            },
          ],
          handsOnExercise:
            'Business requirement: Operations exports Account IDs from a report to match them against ERP billing rows in Excel. Write the exact Salesforce formula field expression using `CASESAFEID()` to expose a safe 18-character ID, identify which key prefix confirms a row is an Account vs. a Case, and state one migration bug prevented.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=000385203&type=1',
          ],
        },
      ],
    },
    {
      slug: 'data-modeling-ui',
      title: '2. Data Modeling',
      summary: 'Objects, relationships, fields, formulas, roll-ups, validation rules, duplicate rules, and Lightning page configuration.',
      lessons: [
        {
          slug: 'standard-custom-objects-relationships',
          title: 'Standard vs Custom Objects & Relationships',
          summary:
            'Design clean Salesforce schemas using standard objects, custom objects, Lookup, Master-Detail, and Junction Objects.',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition:
            'Objects represent database tables in Salesforce: Standard Objects (Account, Contact, Opportunity, Case) ship built-in, while Custom Objects (`__c`) model organization-specific entities. Relationships connect objects via Lookup (loose link), Master-Detail (tight parent-child ownership), or Junction Objects (many-to-many via two Master-Detail fields).',
          simpleConcept:
            'Think of objects like spreadsheets and relationships like columns connecting them. A Lookup is like listing an optional referral contact. A Master-Detail is like an invoice line item that cannot exist without its invoice—if the invoice is deleted, its lines disappear too.',
          businessUseCase:
            'A training academy reuses `Contact` for students, creates `Course__c` for classes, and links them many-to-many with a Junction Object `Enrollment__c` holding Master-Detail links to both parents.',
          behindTheScenes:
            'Master-Detail sets child sharing to Controlled by Parent, enforces cascade delete, enables native Roll-Up Summary fields on the parent, and propagates child DML locks upward to the parent row.',
          limitsAndSecurity:
            'An object supports up to 2 Master-Detail relationships. Converting an existing Lookup to Master-Detail requires every child record to already have a populated parent value.',
          commonMistakes: [
            'Creating custom objects that duplicate built-in standard objects like Account or Case.',
            'Using Master-Detail when child records require independent owners or private sharing.',
          ],
          bestPractices: [
            'Reuse standard objects whenever they match the core business entity.',
            'Choose Lookup by default unless cascade delete, inherited ownership, or Roll-Up Summaries are truly required.',
          ],
          interviewQuestions: [
            {
              question: 'When should you choose Master-Detail over a Lookup relationship?',
              answer:
                'Choose Master-Detail when the child record cannot exist without a parent, must inherit parent ownership and sharing, should cascade-delete with the parent, or requires declarative Roll-Up Summary fields.',
            },
            {
              question: 'How do you model a many-to-many relationship in Salesforce?',
              answer:
                'Create a Junction Object with two Master-Detail relationships pointing to the two parent objects.',
            },
          ],
          handsOnExercise:
            'Business requirement: Model a hospital appointment tracker storing Patients, Doctors, and Appointments where one Patient can visit many Doctors and one Doctor treats many Patients. Specify which standard or custom objects to use, which exact relationship types link them, and what happens to Appointments if a Doctor record is deleted.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.overview_of_custom_object_relationships.htm',
          ],
        },
        {
          slug: 'fields-formulas-rollups',
          title: 'Custom Fields, Formulas & Roll-Up Summaries',
          summary:
            'Model typed custom fields, read-time Formula fields, and parent-side Roll-Up Summary aggregates cleanly.',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition:
            'Custom fields extend standard and custom objects with typed attributes (Text, Picklist, Currency, Date, Lookup, Checkbox). Formula fields calculate read-only values dynamically at query time, while Roll-Up Summary fields aggregate child records (`COUNT`, `SUM`, `MIN`, `MAX`) on the Master side of a Master-Detail relationship.',
          simpleConcept:
            'A Formula field is like an Excel formula that always recalculates when you open the row so the answer is never stale. A Roll-Up Summary is like a subtotal box on the top of an invoice automatically summing all its line items.',
          businessUseCase:
            'Each `Invoice_Line__c` computes `Line_Total__c = Quantity__c * Unit_Price__c` as a Currency Formula field, and the parent `Invoice__c` calculates `Grand_Total__c` using a Roll-Up Summary (`SUM` of `Line_Total__c`).',
          behindTheScenes:
            'Formula fields consume no record storage and recalculate on read, whereas Roll-Up Summaries persist values on the parent and re-trigger the parent’s save cycle whenever qualifying children change.',
          limitsAndSecurity:
            'Each object supports up to 25 Roll-Up Summary fields (Master-Detail only). Formulas referencing `TODAY()` or `NOW()` are non-deterministic and cannot receive standard custom indexes.',
          commonMistakes: [
            'Trying to create a native Roll-Up Summary field across a Lookup relationship.',
            'Filtering large queries on non-deterministic formula fields.',
          ],
          bestPractices: [
            'Prefer Formula fields over manually stored copies for simple derived values.',
            'Check FLS on both the Formula field and any underlying fields for user readability.',
          ],
          interviewQuestions: [
            {
              question: 'Can you create a native Roll-Up Summary field on a Lookup relationship?',
              answer:
                'No—native Roll-Up Summary fields require a Master-Detail relationship. For Lookup relationships, use Flow, Apex triggers, or an established rollup pattern.',
            },
            {
              question: 'Are Formula field values stored in the database?',
              answer:
                'No—they are computed dynamically at read time whenever queried or displayed.',
            },
          ],
          handsOnExercise:
            'Business requirement: Build an Invoice schema (`Invoice__c` Master, `Invoice_Line__c` Detail) with inputs `Quantity__c` (Number) and `Unit_Price__c` (Currency). Define the exact Formula return type/expression for `Line_Total__c` and the Roll-Up Summary configuration for `Invoice__c.Total_Amount__c`, plus explain how to verify it with 2 line items.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.fields_about_roll_up_summary_fields.htm',
          ],
        },
        {
          slug: 'validation-rules-duplicate-rules',
          title: 'Validation Rules & Duplicate Rules',
          summary:
            'Protect CRM data quality before save using formula-based Validation Rules paired with Matching Rules and Duplicate Rules.',
          level: 'BEGINNER',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition:
            'Validation Rules evaluate a boolean formula before a record saves and block the save with an error message whenever the formula returns `true`. Matching Rules define fuzzy or exact field comparisons to spot duplicates, while Duplicate Rules determine whether Salesforce blocks or warns on detected matches.',
          simpleConcept:
            'A Validation Rule is a bouncer checking your ticket: if the rule detects a mistake (returns `true`), the record is turned away with clear instructions on what to fix. Matching + Duplicate Rules act like a front-desk clerk flagging someone who is already registered.',
          businessUseCase:
            'An org blocks Opportunities moving to `Closed Lost` when `Loss_Reason__c` is blank, and prevents duplicate Contacts sharing the same email address across UI forms and integrations.',
          behindTheScenes:
            'Validation Rules execute after before-save triggers/Flows and before the record commits to the database. Because they run server-side, they protect UI edits, API calls, and Data Loader imports alike.',
          limitsAndSecurity:
            'Validation Rules fire for all users unless gated by a Custom Permission bypass (recommended strictly for controlled migrations). Duplicate Rules can allow reporting or hard-block saves.',
          commonMistakes: [
            'Writing Validation Rule formulas backwards (forgetting they fire when the condition is `true`).',
            'Blocking valid edge-case migration loads with no controlled Custom Permission bypass.',
          ],
          bestPractices: [
            'Write clear, actionable error messages telling the user exactly which field to fix.',
            'Pair `ISPICKVAL()` and `ISBLANK()` safely when validating picklists.',
          ],
          interviewQuestions: [
            {
              question: 'Should a Validation Rule formula evaluate to `true` for valid data or invalid data?',
              answer:
                'Invalid data—when the formula evaluates to `true`, Salesforce blocks the save and displays your configured error message.',
            },
            {
              question: 'What is the difference between a Matching Rule and a Duplicate Rule?',
              answer:
                'Matching Rules define how records are compared to detect duplicates; Duplicate Rules define the action Salesforce takes when a match occurs (Allow with alert/report or Block).',
            },
          ],
          handsOnExercise:
            'Business requirement: Prevent reps from saving an Opportunity with `StageName = "Closed Lost"` if `Loss_Reason__c` is empty, while allowing a Migration user holding `Bypass_Validation` permission to import historical deals. Write the exact Validation Rule formula and the exact error location/message to verify with one valid and one invalid test case.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.fields_about_field_validation.htm',
          ],
        },
        {
          slug: 'page-layouts-lightning-pages',
          title: 'Page Layouts & Lightning Pages',
          summary:
            'Structure record detail views cleanly using Page Layouts, Lightning App Builder FlexiPages, and Dynamic Forms visibility rules.',
          level: 'BEGINNER',
          estimatedMinutes: 15,
          isPublicSample: false,
          definition:
            'Page Layouts control classic field ordering, buttons, and related lists per Profile and Record Type. Lightning Record Pages (built in Lightning App Builder) arrange components, tabs, and Dynamic Forms sections across desktop and mobile with conditional visibility rules.',
          simpleConcept:
            'Think of Page Layouts as the underlying furniture catalog (related lists and classic fields) and Lightning Record Pages as the room designer deciding where each tab, panel, and conditional field sits on screen.',
          businessUseCase:
            'A Support Manager sees an Escalation Details section on high-priority Cases automatically using Dynamic Forms conditional visibility (`Priority equals High`), keeping low-priority forms uncluttered for agents.',
          behindTheScenes:
            'Page Layout visibility rules control UI rendering only—they are **not** a security boundary. Users with API access can still read or edit any field permitted by their CRUD, FLS, and sharing permissions.',
          limitsAndSecurity:
            'Never hide sensitive fields (like SSN or Margin) only via Page Layouts or Dynamic Forms. Always enforce true access denial using Field-Level Security (FLS) in Permission Sets.',
          commonMistakes: [
            'Treating read-only Page Layout fields as secure against API/Data Loader edits.',
            'Cloning duplicate Lightning Pages when Dynamic Forms visibility rules solve it cleanly.',
          ],
          bestPractices: [
            'Use Dynamic Forms for conditional field sections and clean tab organization.',
            'Assign Lightning Pages cleanly by App, Record Type, and Profile where needed.',
          ],
          interviewQuestions: [
            {
              question: 'If a field is removed from a Page Layout, can a user still access it via SOQL or the REST API?',
              answer:
                'Yes—Page Layouts control UI presentation only. True field access restriction requires Field-Level Security (FLS) via Permission Sets or Profiles.',
            },
            {
              question: 'What advantage do Dynamic Forms provide over classic Page Layouts?',
              answer:
                'They let admins place individual fields and sections directly in Lightning App Builder and show or hide them conditionally based on field values, user attributes, or device type.',
            },
          ],
          handsOnExercise:
            'Business requirement: On the `Case` Lightning Record Page, show the `Root_Cause_Summary__c` field only when `Status` equals `Closed`, and keep `Internal_Cost__c` hidden from Support Agents even via API. Document which setting handles the conditional UI rule and which setting enforces true API security.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.dynamic_forms_overview.htm',
          ],
        },
      ],
    },
    {
      slug: 'admin-tools-service',
      title: '3. Admin Tools, Security & Service',
      summary: 'Permission Sets, reports, dashboards, and an end-to-end overview of Sales Cloud and Service Cloud.',
      lessons: [
        {
          slug: 'profiles-permission-sets-intro',
          title: 'Profiles, Permission Sets & Permission Set Groups',
          summary:
            'Adopt modern least-privilege access using minimal base Profiles, additive Permission Sets, and persona Permission Set Groups.',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: true,
          definition:
            'Every Salesforce user has exactly one Profile providing mandatory baseline defaults. Permission Sets are additive collections of object, field, app, and Apex permissions. Permission Set Groups bundle multiple Permission Sets for a job persona and support Muting Permission Sets to subtract specific permissions inside that group.',
          simpleConcept:
            'Think of a Profile as your basic employee badge getting you into the building lobby. Permission Sets are extra room keys added for your job. A Permission Set Group is a lanyard holding the standard set of keys for a role like Regional Sales Rep.',
          businessUseCase:
            'Instead of cloning 20 fragile Profiles, an org gives all sales employees one minimal baseline Profile plus a `Sales_Rep` Permission Set Group combining Core CRM, Quotes, and Dashboards Permission Sets.',
          behindTheScenes:
            'Permissions are computed as the additive union of a user’s Profile and all assigned Permission Sets (minus any muted entries inside a Permission Set Group). Permission Sets never override a Profile grant.',
          limitsAndSecurity:
            'Profiles and Permission Sets control CRUD, FLS, and feature permissions—not record-level sharing (which is controlled separately by OWD, Role Hierarchy, Sharing Rules, and Apex sharing).',
          commonMistakes: [
            'Cloning full Admin Profiles for minor team differences (Profile sprawl).',
            'Expecting a standalone Permission Set to remove permissions already granted by the Profile.',
          ],
          bestPractices: [
            'Keep base Profiles minimal and manage feature/object/field access through Permission Sets and PSGs.',
            'Audit `View All Data` and `Modify All Data` assignments quarterly.',
          ],
          interviewQuestions: [
            {
              question: 'Can a Permission Set remove an access permission already granted by a user’s Profile?',
              answer:
                'No—Permission Sets are strictly additive. To restrict access, remove it from the Profile and use Permission Set Groups (with Muting Permission Sets inside the group if needed).',
            },
            {
              question: 'What is the purpose of a Muting Permission Set?',
              answer:
                'It turns off specific permissions granted by other Permission Sets inside the same Permission Set Group without duplicating or modifying the underlying Permission Sets.',
            },
          ],
          handsOnExercise:
            'Business requirement: You have 40 Support Agents who need Read/Edit on Cases and 5 Support Contractors who need the exact same access except NO permission to Delete Cases or Export Reports. Design the exact Profile, Permission Sets, Permission Set Group, and Muting Permission Set layout and confirm contractors cannot export reports.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.perm_set_groups.htm',
          ],
        },
        {
          slug: 'reports-dashboards-basics',
          title: 'Reports, Report Types & Dashboards',
          summary:
            'Build Tabular, Summary, Matrix, and Joined reports and visualize live KPIs with Lightning and Dynamic Dashboards.',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition:
            'A Salesforce Report queries live CRM records through a Report Type (defining available objects and join rules) in four formats: Tabular, Summary, Matrix, and Joined. Dashboards convert Summary, Matrix, or Joined reports into visual charts, gauges, and KPI cards.',
          simpleConcept:
            'A Report Type chooses which filing cabinets you can open, the Report arranges and totals the rows, and the Dashboard turns those totals into executive charts.',
          businessUseCase:
            'A VP of Sales tracks quarterly Closed Won revenue grouped by Region and Stage in a Matrix report powering a Dynamic Dashboard so each regional manager sees only their own team’s slice.',
          behindTheScenes:
            'Reports run in the context of the viewing user (respecting CRUD, FLS, and sharing). Dashboards either cache results under a fixed running user or dynamically per viewer in a Dynamic Dashboard.',
          limitsAndSecurity:
            'Sharing a "Run as Admin" Dashboard with junior reps can expose restricted pipeline numbers. Browser report previews display up to 2,000 rows; export CSVs for larger sets.',
          commonMistakes: [
            'Trying to attach a plain ungrouped Tabular report directly to a Dashboard chart.',
            'Using "Run as Specified User" with an Admin user on sensitive regional dashboards.',
          ],
          bestPractices: [
            'Use Custom Report Types when left outer joins ("A with or without B") are required.',
            'Filter large reports on indexed date fields (`CreatedDate`, `CloseDate`) for fast loads.',
          ],
          interviewQuestions: [
            {
              question: 'What are the four report formats supported in Salesforce?',
              answer:
                'Tabular (flat list), Summary (grouped rows), Matrix (grouped rows and columns), and Joined (multiple report blocks displayed side by side).',
            },
            {
              question: 'What is a Dynamic Dashboard and when should you use it?',
              answer:
                'A Dynamic Dashboard runs as the currently logged-in user so every viewer sees only the records permitted by their own sharing and field permissions.',
            },
          ],
          handsOnExercise:
            'Business requirement: Build an Opportunity Pipeline Matrix report for 3 Regional Managers showing total `Amount` grouped by `StageName` (rows) and `CloseDate` quarter (columns) for the current fiscal year. State whether its Dashboard should be Static or Dynamic and how you will verify Manager A cannot see Manager B’s private deals.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.reports_overview.htm',
          ],
        },
        {
          slug: 'sales-and-service-cloud-overview',
          title: 'Sales Cloud & Service Cloud Overview',
          summary:
            'Understand the core end-to-end CRM lifecycles across Sales Cloud (Lead → Opportunity → Quote) and Service Cloud (Case → Queue → SLA).',
          level: 'BEGINNER',
          estimatedMinutes: 20,
          isPublicSample: false,
          definition:
            'Sales Cloud manages revenue-generation workflows from initial Lead capture and conversion through Accounts, Contacts, Opportunities, and Quotes. Service Cloud manages post-sale customer support through Cases, Queues, Assignment/Escalation Rules, Entitlements/SLAs, and Knowledge articles.',
          simpleConcept:
            'Sales Cloud helps win the customer—tracking inquiries, sales stages, and deals until closed won. Service Cloud helps keep the customer happy afterward—routing questions and outages to the right support queue before deadlines expire.',
          businessUseCase:
            'When a marketing Lead converts into an Account, Contact, and Opportunity, Sales closes the deal in Sales Cloud. Two months later, when that customer submits a billing question via email, Service Cloud automatically opens a Case linked to the exact same Account and routes it to the Billing Queue.',
          behindTheScenes:
            'Both clouds share the same unified Salesforce Customer 360 core (`Account` and `Contact`), allowing sales reps to see open support Cases before renewal calls and support agents to see Account SLA tier automatically.',
          limitsAndSecurity:
            'Keep Sales and Service permissions cleanly separated via distinct Permission Set Groups so support agents can read Account tiers without accidentally editing Opportunity pricing.',
          commonMistakes: [
            'Creating duplicate Account records separately for Sales and Support instead of sharing one unified Account.',
            'Omitting a catch-all Queue in Case Assignment Rules so unmatched tickets sit unowned.',
          ],
          bestPractices: [
            'Map Lead conversion field mappings cleanly so Sales and Support inherit complete context from day one.',
            'Configure Business Hours before activating Case Escalation Rules or Entitlement Milestones.',
          ],
          interviewQuestions: [
            {
              question: 'Which core standard objects are created during standard Lead conversion in Sales Cloud?',
              answer:
                'Converting a Lead creates (or links to) an Account, a Contact, and optionally an Opportunity.',
            },
            {
              question: 'How do Sales Cloud and Service Cloud share a unified customer view?',
              answer:
                'Both clouds sit on the same core `Account` and `Contact` tables, linking pre-sale Opportunities and post-sale Cases directly to the same customer record.',
            },
          ],
          handsOnExercise:
            'Business requirement: Trace one B2B customer journey across both clouds—a new inquiry arrives from the website, converts into a $40,000 deal, closes won, and later opens a High-priority outage email. List the exact standard Salesforce objects created in order (Lead → Account/Contact/Opportunity → Case), the Service Queue assigned, and the check proving a Sales Rep sees the open Case on the Account page.',
          officialReferences: [
            'https://help.salesforce.com/s/articleView?id=sf.sales_core.htm',
            'https://help.salesforce.com/s/articleView?id=sf.support_overview.htm',
          ],
        },
      ],
    },
  ],
};

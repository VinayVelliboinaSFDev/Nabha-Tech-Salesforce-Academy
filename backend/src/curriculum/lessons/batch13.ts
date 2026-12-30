import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 13 — Module 6 (Salesforce Security, Part 1 of 2):
 * 6 complete, reviewed lessons. Total honest count after Batch 13: 68 / 120 (56.7%).
 */
export const BATCH_13_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-security-model',
    moduleNumber: 6,
    title: 'Salesforce Security Model & Platform Layers',
    summary:
      'Build a rock-solid mental model of Salesforce security from Org access and Authentication through CRUD, FLS, and Record-Level Sharing.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: true,
    simulationSceneId: 'security-architecture',
    conceptDefinition:
      'Salesforce defends data across **distinct, independent layers**: 1) Org access (IP ranges, login hours, MFA/SSO), 2) Object-level access (**CRUD** via Profiles & Permission Sets), 3) Field-level access (**FLS**), and 4) Record-level access (**Sharing**: OWD, Role Hierarchy, Sharing Rules, Manual/Apex Sharing).',
    whyNeeded:
      'Confusing these layers causes severe security holes—such as assuming hiding a field on a Page Layout protects it, or assuming `with sharing` enforces CRUD and FLS.',
    businessUseCase:
      'A regulated financial org requires MFA + SSO at login, blocks export of SSN fields via FLS, and isolates client accounts per advisor using Private OWD + Role Hierarchy.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Gate entry at Org & Auth layer',
        explanation:
          'Enforce MFA, SSO, trusted IP ranges, and session timeout policies.',
      },
      {
        stepNumber: 2,
        title: 'Evaluate Object CRUD & Field-Level Security',
        explanation:
          'Permissions from Profile + Permission Sets determine which objects and fields a user may read or edit.',
      },
      {
        stepNumber: 3,
        title: 'Evaluate Record-Level Sharing independently',
        explanation:
          'OWD sets the restrictive baseline; Role Hierarchy, Sharing Rules, Teams, and Apex Sharing can only open access upward.',
      },
    ],
    realWorldApplication:
      'Explore the interactive **Security Architecture** simulation under `/simulations` to see how a request is checked at each gate independently.',
    behindTheScenes:
      'Effective access to a specific field on a specific row is the **intersection** of CRUD AND FLS AND Record-Level Sharing—passing two gates still fails if the third denies access.',
    limitsAndSecurity:
      'Avoid granting broad system permissions (`Modify All Data`, `View All Data`) except to audited break-glass admins.',
    commonMistakes: [
      'Treating Page Layouts as security boundaries.',
      'Assuming `with sharing` in Apex enforces CRUD and FLS.',
      'Leaving sensitive objects at `Public Read/Write` OWD.',
    ],
    bestPractices: [
      'Always follow the Principle of Least Privilege.',
      'Separate CRUD, FLS, and Sharing in every architecture review and test.',
      'Audit privileged permissions quarterly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Name the three core data-access layers in Salesforce.',
        answer:
          'Object-level access (CRUD), Field-level security (FLS), and Record-level sharing (OWD, Role Hierarchy, Sharing Rules, Teams, Manual/Apex Sharing).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'If a user has Opportunity CRUD Read and FLS Read on `Amount`, can they still be denied viewing a peer’s Opportunity?',
        answer:
          'Yes! If Opportunity OWD is `Private` and no Role Hierarchy, Sharing Rule, or Team grants access to that row, Record-Level Sharing blocks it.',
      },
    ],
    handsOnExercise:
      'Trace a Sales Rep’s request to update `Account.AnnualRevenue` across all four security gates (Org Auth → CRUD → FLS → Sharing).',
    knowledgeCheck: {
      question: 'Which layer determines which specific rows of an object a user can view or edit?',
      options: ['Field-Level Security (FLS)', 'Page Layout', 'Record-Level Sharing', 'Validation Rule'],
      correctIndex: 2,
      explanation:
        'Record-Level Sharing (OWD, Role Hierarchy, Sharing Rules, Manual/Apex Sharing) controls row-level visibility and edit access.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.security_data_access.htm',
      ],
    },
  },
  {
    slug: 'profiles-permission-sets-groups',
    moduleNumber: 6,
    title: 'Profiles, Permission Sets & Permission Set Groups',
    summary:
      'Implement least-privilege CRUD/FLS administration cleanly with minimal base Profiles, modular Permission Sets, and Permission Set Groups with Muting.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Profiles define a user’s single baseline template. Permission Sets layer additive CRUD, FLS, Apex, and custom permissions on top. Permission Set Groups bundle multiple Permission Sets into reusable job personas and allow Muting Permission Sets to suppress unwanted permissions inside that group.',
    whyNeeded:
      'Enterprises with cloned Profiles suffer drift, accidental over-permissioning, and painful audits whenever compliance checks who can edit sensitive fields.',
    businessUseCase:
      'A healthcare org assigns every employee a minimal `Standard Base` Profile and composes `Billing Specialist` access using a Permission Set Group with `Delete` muted on `Invoice__c`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Minimize base Profiles',
        explanation:
          'Store only universal login/session defaults on the Profile.',
      },
      {
        stepNumber: 2,
        title: 'Create functional Permission Sets',
        explanation:
          'Bundle related CRUD/FLS/Apex permissions around a single capability.',
      },
      {
        stepNumber: 3,
        title: 'Compose personas with Permission Set Groups & Muting',
        explanation:
          'Assign groups to personas and use Muting Permission Sets for fine-grained exceptions.',
      },
    ],
    realWorldApplication:
      'Never grant `View All` / `Modify All` on an object inside a Permission Set when you only meant to allow reading/editing owned records—those flags bypass **all** Sharing Rules!',
    behindTheScenes:
      'Salesforce computes effective CRUD/FLS as the union of Profile + Permission Sets + active Permission Set Groups (minus muted permissions inside each group).',
    limitsAndSecurity:
      'Object-level `View All` and `Modify All` override OWD and Sharing Rules completely—treat them as high-risk permissions.',
    commonMistakes: [
      'Cloning Profiles for one-off permission requests.',
      'Assuming a Muting Permission Set mutes permissions granted directly by a user’s Profile (it only mutes within that PSG!).',
    ],
    bestPractices: [
      'Document every Permission Set Group with a clear business owner.',
      'Review `View All` / `Modify All` flags during every pull request touching metadata.',
      'Use session-based Permission Sets for temporary elevated access.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Does a Muting Permission Set remove permissions granted directly by a user’s Profile?',
        answer:
          'No! A Muting Permission Set only suppresses permissions inside the specific **Permission Set Group** to which it belongs.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the danger of granting `View All` on an object inside a Permission Set?',
        answer:
          '`View All` completely bypasses Record-Level Sharing (OWD, Role Hierarchy, Sharing Rules) for that object.',
      },
    ],
    handsOnExercise:
      'Design a Permission Set Group for a `Junior Support Agent` that bundles `Case_Core` + `Account_Read` while muting `Delete` on `Case`.',
    knowledgeCheck: {
      question: 'Which object-level flag completely bypasses OWD and Sharing Rules for reading rows?',
      options: ['Read', 'View All', 'Create', 'Access Activities'],
      correctIndex: 1,
      explanation:
        'Granting `View All` on an object bypasses all record-level sharing restrictions for read access.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.perm_set_groups.htm',
      ],
    },
  },
  {
    slug: 'organization-wide-defaults-owd',
    moduleNumber: 6,
    title: 'Organization-Wide Defaults (OWD) Baseline',
    summary:
      'Configure the most restrictive record-sharing baseline accurately using `Private`, `Public Read Only`, `Public Read/Write`, and `Controlled by Parent`.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: true,
    conceptDefinition:
      'Organization-Wide Defaults (OWD) define the **most restrictive baseline level of record access** across users who do not own a record. Core settings include `Private` (owner + hierarchy/rules only), `Public Read Only`, `Public Read/Write`, and `Controlled by Parent` (required for Master-Detail children).',
    whyNeeded:
      'Every other sharing mechanism in Salesforce (Role Hierarchy, Sharing Rules, Manual/Apex Sharing, Teams) is strictly **additive**. You can open access upward from OWD, never restrict below it.',
    businessUseCase:
      'A sales org sets `Opportunity` OWD to `Private` so competing Account Executives cannot view each other’s sensitive deal pricing unless explicitly shared.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Ask: "Should ANY user be restricted from viewing a record they don’t own?"',
        explanation:
          'If yes, OWD must be **`Private`**. If all can view but only owners edit, use `Public Read Only`.',
      },
      {
        stepNumber: 2,
        title: 'Set External Access OWD separately',
        explanation:
          'Always keep External Default Access (`Private`) stricter than Internal Default Access when Experience Cloud is enabled.',
      },
      {
        stepNumber: 3,
        title: 'Open up access deliberately using additive rules',
        explanation:
          'Grant managers access via Role Hierarchy and cross-team access via Sharing Rules or Teams.',
      },
    ],
    realWorldApplication:
      'Changing OWD on a large object (millions of rows) triggers a massive sharing recalculation job—always plan OWD changes during low-traffic maintenance windows!',
    behindTheScenes:
      'OWD defaults determine what rows are inserted into Salesforce’s internal `*Share` tables.',
    limitsAndSecurity:
      'Never set sensitive financial, HR, or legal custom objects to `Public Read/Write` thinking a Sharing Rule can hide them later.',
    commonMistakes: [
      'Trying to restrict access using a Sharing Rule when OWD is already `Public Read/Write`.',
      'Forgetting to set **External Default Access** to `Private` when launching a customer portal.',
    ],
    bestPractices: [
      'Start sensitive objects at `Private` and grant only required access outward.',
      'Always lock down External OWD separately from Internal OWD.',
      'Schedule OWD changes during off-peak hours for large data volumes.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'If `Account` OWD is `Public Read/Write`, can you use a Sharing Rule to hide VIP Accounts from junior reps?',
        answer:
          'No. Sharing Rules can only *grant* additional access—never take it away. Lower OWD to `Private` first and share outward.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What OWD setting applies to child objects in a Master-Detail relationship?',
        answer:
          '`Controlled by Parent`—the child inherits its sharing access directly from the master parent record.',
      },
    ],
    handsOnExercise:
      'Choose the correct Internal and External OWD settings for `Account`, `Opportunity`, `Case`, and `Invoice_Line__c` (Master-Detail) for a B2B company with a Customer Portal.',
    knowledgeCheck: {
      question: 'Which statement accurately describes Salesforce OWD?',
      options: [
        'OWD can be narrowed later using criteria-based Sharing Rules.',
        'OWD sets the most restrictive baseline; other sharing rules only open access up.',
        'OWD replaces object-level CRUD completely.',
        'OWD only applies to custom objects.',
      ],
      correctIndex: 1,
      explanation:
        'OWD is strictly the baseline floor for record-level access; all other sharing features only expand access.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.security_sharing_owd_about.htm',
      ],
    },
  },
  {
    slug: 'role-hierarchy-access',
    moduleNumber: 6,
    title: 'Role Hierarchy & Grant Access Using Hierarchies',
    summary:
      'Model vertical managerial visibility accurately using the Role Hierarchy and understand when to disable `Grant Access Using Hierarchies` on custom objects.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'The **Role Hierarchy** grants users higher in the hierarchy the same record-level access (view/edit/delete) as users directly below them. It is enabled permanently for standard objects and can be toggled via **Grant Access Using Hierarchies** on custom objects.',
    whyNeeded:
      'Regional Sales Directors and VPs need visibility into their direct reports’ Opportunities and Cases without manually adding them to hundreds of Sharing Rules.',
    businessUseCase:
      'An `HR_Review__c` custom object disables **Grant Access Using Hierarchies** so a manager cannot automatically read their subordinate’s confidential peer-review record.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Design roles around data visibility, not org charts',
        explanation:
          'Keep hierarchies lean and avoid cloning roles for minor job titles with identical sharing needs.',
      },
      {
        stepNumber: 2,
        title: 'Review `Grant Access Using Hierarchies` for sensitive custom objects',
        explanation:
          'Uncheck it for HR/compliance objects where vertical inheritance is inappropriate.',
      },
      {
        stepNumber: 3,
        title: 'Prevent Role Hierarchy skew',
        explanation:
          'Limit deep nesting and avoid placing high-volume record owners under rapidly changing role branches.',
      },
    ],
    realWorldApplication:
      'Users assigned to a **peer role** at the same level do **not** automatically see each other’s private records—horizontal sharing requires Sharing Rules or Teams.',
    behindTheScenes:
      'Role-based access calculates vertically using the user’s assigned `UserRoleId`; moving a user between roles triggers automatic sharing recalculations.',
    limitsAndSecurity:
      'Remember: Role Hierarchy grants **Record-Level Sharing only**—a manager still needs CRUD/FLS on the object/field via Profile or Permission Set!',
    commonMistakes: [
      'Mirroring every single HR job title in the Role Hierarchy (creates role sprawl and slow sharing recalcs).',
      'Assuming a peer in the exact same Role sees another peer’s private records.',
      'Forgetting to disable `Grant Access Using Hierarchies` on confidential custom objects.',
    ],
    bestPractices: [
      'Design Role Hierarchy strictly for **data-sharing requirements**, not HR titles.',
      'Use flat hierarchies where horizontal rules suffice to reduce sharing recalculation overhead.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'If two Sales Reps share the exact same Role and Opportunity OWD is `Private`, can they see each other’s Opportunities?',
        answer:
          'No. Role Hierarchy grants *vertical* access upward to managers, never *horizontal* access between peers.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Can you disable `Grant Access Using Hierarchies` on standard objects like `Opportunity`?',
        answer:
          'No. You can disable `Grant Access Using Hierarchies` only on **custom objects**.',
      },
    ],
    handsOnExercise:
      'Simplify a 15-role HR org chart into a lean 5-role Salesforce Role Hierarchy designed purely around record visibility.',
    knowledgeCheck: {
      question: 'Which object types allow unchecking `Grant Access Using Hierarchies`?',
      options: [
        'All standard objects',
        'Custom objects only',
        'Master-Detail child objects only',
        'Accounts and Opportunities only',
      ],
      correctIndex: 1,
      explanation:
        '`Grant Access Using Hierarchies` is always on for standard objects and can only be disabled on custom objects.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.admin_roles.htm',
      ],
    },
  },
  {
    slug: 'sharing-rules-public-groups',
    moduleNumber: 6,
    title: 'Owner-Based & Criteria-Based Sharing Rules',
    summary:
      'Grant horizontal record-level access across teams and regions automatically using Owner-Based and Criteria-Based Sharing Rules with Public Groups.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Sharing Rules automatically grant **horizontal** (lateral) record access across roles, territories, or Public Groups. **Owner-Based** rules share records owned by specific groups/roles; **Criteria-Based** rules share records matching specific field values (e.g., `Region__c = EMEA`).',
    whyNeeded:
      'Role Hierarchy covers upward visibility, but real teams collaborate sideways—for example, Deal Desk needs Read access to all Opportunities over `$100,000` regardless of owner.',
    businessUseCase:
      'A Criteria-Based Sharing Rule automatically shares any `Case` with `Product_Line__c = Billing` to the `Billing_Specialists` Public Group with Read/Write access.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create Public Groups for target audiences',
        explanation:
          'Add Roles, Roles & Subordinates, or individual users to reusable Public Groups.',
      },
      {
        stepNumber: 2,
        title: 'Choose Owner-Based vs. Criteria-Based rule',
        explanation:
          'Keep criteria fields indexed/simple (note: Lookup and Formula fields cannot be used in Criteria-Based Sharing Rules!).',
      },
      {
        stepNumber: 3,
        title: 'Set access level (`Read Only` or `Read/Write`)',
        explanation:
          'Apply least privilege—grant `Read Only` unless editing is truly required.',
      },
    ],
    realWorldApplication:
      'Remember the **limit of 300 total Sharing Rules per object** (up to 50 Criteria-Based Sharing Rules per object by default)—combine criteria cleanly into Public Groups.',
    behindTheScenes:
      'Whenever a rule is saved or a matching field updates, Salesforce updates the object’s internal `*Share` table (`RowCause = Rule`).',
    limitsAndSecurity:
      'Formula fields, Lookup fields, and Long Text Areas cannot be evaluated inside Criteria-Based Sharing Rules. Note also that Sharing Rules never restrict access below OWD.',
    commonMistakes: [
      'Trying to reference a Formula field inside a Criteria-Based Sharing Rule.',
      'Creating dozens of tiny Sharing Rules instead of grouping users into a Public Group.',
    ],
    bestPractices: [
      'Target Public Groups rather than individual roles so future team changes require zero rule edits.',
      'Consolidate overlapping rules to stay well under the 300-rule / 50-criteria-rule limits.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the difference between Owner-Based and Criteria-Based Sharing Rules?',
        answer:
          'Owner-Based rules share records based on *who owns* the record; Criteria-Based rules share records based on *field values* inside the record.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Can you reference a Formula field inside a Criteria-Based Sharing Rule?',
        answer:
          'No. Criteria-Based Sharing Rules do not support formula fields (or lookups/long text areas).',
      },
    ],
    handsOnExercise:
      'Design a Criteria-Based Sharing Rule sharing high-value Opportunities (`Amount >= 100000`) as Read-Only to a `Deal_Desk` Public Group.',
    knowledgeCheck: {
      question: 'Which field type is NOT supported in Criteria-Based Sharing Rule conditions?',
      options: ['Picklist', 'Checkbox', 'Formula field', 'Currency'],
      correctIndex: 2,
      explanation:
        'Formula fields are computed at read time and cannot be used inside Criteria-Based Sharing Rules.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.security_about_sharing_rules.htm',
      ],
    },
  },
  {
    slug: 'manual-and-apex-managed-sharing',
    moduleNumber: 6,
    title: 'Manual Sharing & Apex Managed Sharing',
    summary:
      'Grant dynamic, programmatic record access via `__Share` tables and custom Apex Sharing Reasons that persist safely across ownership changes.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Manual Sharing lets record owners share a single record ad-hoc (`RowCause = Manual`). **Apex Managed Sharing** writes directly to a custom object’s `__Share` table using a custom **Apex Sharing Reason** (`__c`), enabling complex dynamic sharing rules that persist even when record ownership changes.',
    whyNeeded:
      'Standard Criteria-Based Sharing Rules cannot evaluate dynamic junction objects (like `Project_Member__c` assigning consultants to specific `Project__c` rows). Apex Managed Sharing solves this cleanly.',
    businessUseCase:
      'Adding a consultant to `Project_Member__c` triggers an Apex handler inserting a `Project__Share` row with `RowCause = Schema.Project__Share.RowCause.Project_Member__c` and `AccessLevel = \'Edit\'`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define an Apex Sharing Reason on the custom object',
        explanation:
          'Go to Object Manager → Apex Sharing Reasons (custom objects only!).',
      },
      {
        stepNumber: 2,
        title: 'Insert `__Share` rows in bulk when assignments change',
        explanation:
          'Populate `ParentId`, `UserOrGroupId`, `AccessLevel`, and `RowCause`.',
      },
      {
        stepNumber: 3,
        title: 'Clean up `__Share` rows when assignments are removed',
        explanation:
          'Query strictly by `RowCause` + `ParentId` + `UserOrGroupId` so you never delete unrelated shares.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Inserting an Apex Managed Share Row',
      source: `public with sharing class ProjectSharingService {
    public static Project__Share createMemberShare(Id projectId, Id userId) {
        Project__Share share = new Project__Share();
        share.ParentId = projectId;
        share.UserOrGroupId = userId;
        share.AccessLevel = 'Edit';
        share.RowCause = Schema.Project__Share.RowCause.Manual;
        return share;
    }
}`,
    },
    realWorldApplication:
      'Unlike `RowCause = Manual` (which Salesforce automatically **deletes** when the record owner changes!), custom Apex Sharing Reasons **survive ownership transfers**.',
    behindTheScenes:
      'Note that the `__Share` table only exists for objects whose OWD is more restrictive than `Public Read/Write` (`Private` or `Public Read Only`).',
    limitsAndSecurity:
      'Always verify you cannot grant higher access than needed (`Read` vs. `Edit`), and remember that `AccessLevel = \'All\'` is reserved for owners/system.',
    commonMistakes: [
      'Using `RowCause = Manual` for programmatic sharing (gets wiped on owner change!).',
      'Trying to create a custom Apex Sharing Reason on a standard object like `Account` (not supported!).',
      'Forgetting to revoke old `__Share` rows when a member is removed from a project.',
    ],
    bestPractices: [
      'Use custom Apex Sharing Reasons on custom objects so shares persist on ownership change.',
      'Re-run cleanup queries inside `after delete` / `after update` handlers.',
      'Avoid using Apex Managed Sharing when standard Sharing Rules or Teams already fit.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What happens to a `RowCause = Manual` share row when a record’s owner changes?',
        answer:
          'Salesforce automatically deletes Manual share rows when record ownership changes. Custom **Apex Sharing Reasons** persist across ownership transfers.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Why might `Project__Share` not exist as a queryable table in an org?',
        answer:
          'Because Salesforce only creates/enables `*Share` tables when the object’s OWD is set to `Private` or `Public Read Only` (not `Public Read/Write` or `Controlled by Parent`).',
      },
    ],
    handsOnExercise:
      'Write a bulkified `ProjectMemberSharingService` that inserts `Project__Share` rows on `after insert` and deletes matching rows on `after delete`.',
    knowledgeCheck: {
      question: 'Which `RowCause` survives when a custom object record changes ownership?',
      options: ['Manual', 'Custom Apex Sharing Reason', 'Owner-Only', 'Temporary Share'],
      correctIndex: 1,
      explanation:
        'Custom Apex Sharing Reasons (`__c`) persist across record ownership transfers, whereas `Manual` shares are automatically deleted.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_bulk_sharing_creating_with_apex.htm',
      ],
    },
  },
];

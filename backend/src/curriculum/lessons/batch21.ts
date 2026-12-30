import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 21 — Module 10: Salesforce DevOps & Advanced Salesforce (Part 1 of 2, 6 lessons).
 * Covers SFDX source-driven development, Salesforce CLI, Git branching, Metadata API & package.xml,
 * CI/CD pipelines, and testing strategy.
 */
export const BATCH_21_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-dx-source-driven',
    moduleNumber: 10,
    title: 'Salesforce DX & Source-Driven Development',
    summary:
      'Shift from org-driven Change Sets to source-driven development where Git—not a sandbox—is your single source of truth.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 18,
    isPublicSample: false,
    conceptDefinition:
      '**Salesforce DX (SFDX)** re-centers development around **source-driven workflows**: metadata lives cleanly decomposed in **Git** (`force-app/main/default/...`), developers work in isolated **scratch orgs** or source-tracked Developer sandboxes, and changes promote through automated CI/CD rather than manual clicks.',
    whyNeeded:
      'Org-driven Change Sets overwrite teammates’ edits silently, lack peer-review diffs, cannot easily roll back, and make tracking who changed what in Production nearly impossible.',
    businessUseCase:
      'A 12-person Salesforce team configures `sfdx-project.json`, enables **Dev Hub** for ephemeral scratch orgs, commits granular XML metadata per feature branch, and reviews every Flow/Apex diff via Pull Requests before merging.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Understand the SFDX project structure',
        explanation:
          '`sfdx-project.json` defines package directories and `sourceApiVersion`; `config/project-scratch-def.json` defines scratch org shape/features; `force-app/` stores decomposed source-format metadata.',
      },
      {
        stepNumber: 2,
        title: 'Use source tracking in scratch orgs & Dev sandboxes',
        explanation:
          'Source tracking detects local and remote diffs cleanly so you retrieve/deploy only what changed—never overwriting teammates’ unrelated work.',
      },
      {
        stepNumber: 3,
        title: 'Treat Git as the single source of truth',
        explanation:
          'Every approved admin or developer change lands in Git first and deploys forward deterministically to QA, UAT, and Production.',
      },
    ],
    codeExample: {
      language: 'json',
      title: 'Minimal sfdx-project.json Configuration',
      source: `{
  "packageDirectories": [
    { "path": "force-app", "default": true }
  ],
  "name": "nabha-crm",
  "namespace": "",
  "sfdcLoginUrl": "https://login.salesforce.com",
  "sourceApiVersion": "60.0"
}`,
    },
    realWorldApplication:
      'Use **Scratch Orgs** for greenfield/modular package development and **Source-Tracked Developer Sandboxes** when you depend heavily on complex legacy org setup.',
    behindTheScenes:
      'Source format decomposes monolithic files (like `CustomObject`) into small individual XML files per field, validation rule, and list view—dramatically reducing Git merge conflicts.',
    limitsAndSecurity:
      'Never commit `.sfdx/`, `.sf/`, auth URLs, or personal org credentials to Git. Keep secrets strictly inside CI/CD encrypted environment variables or secret stores.',
    commonMistakes: [
      'Making "quick hotfixes" directly in Production without back-porting them into Git.',
      'Forgetting `.forceignore` entries for noisy local profile/metadata files.',
    ],
    bestPractices: [
      'Pin `sourceApiVersion` deliberately and upgrade across all branches together during seasonal releases.',
      'Keep `project-scratch-def.json` aligned with Production editions and enabled features.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the core difference between org-driven development and source-driven development in Salesforce?',
        answer:
          'In org-driven development (Change Sets), a sandbox/org is the source of truth, making diffs, code reviews, and rollbacks hard. In source-driven development (SFDX), a Git repository is the single source of truth, and orgs are reproducible deployment targets.',
      },
      {
        difficulty: 'BASIC',
        question: 'How does Salesforce source format reduce Git merge conflicts compared to legacy Metadata API format?',
        answer:
          'Source format splits large composite XML files (like an entire `Account.object`) into separate small files for each field, validation rule, and compact layout so two developers editing different fields rarely conflict.',
      },
    ],
    handsOnExercise:
      'Inspect or scaffold an `sfdx-project.json`, `.forceignore`, and `config/project-scratch-def.json` with a short README explaining each file’s role.',
    knowledgeCheck: {
      question: 'Which file in an SFDX project declares `packageDirectories` and `sourceApiVersion`?',
      options: ['package.xml', 'sfdx-project.json', 'project-scratch-def.json', '.forceignore'],
      correctIndex: 1,
      explanation:
        '`sfdx-project.json` sits at the root of every SFDX project to configure package directories, login URL, namespace, and source API version.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm',
      ],
    },
  },
  {
    slug: 'salesforce-cli-workflows',
    moduleNumber: 10,
    title: 'Salesforce CLI Authentication, Deploy & Test',
    summary:
      'Automate org login, scratch org creation, source deploy/retrieve, validation-only runs, and Apex test execution using modern `sf` commands.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      'The modern **Salesforce CLI (`sf`)** is the command-line engine behind VS Code Salesforce Extensions and CI/CD runners. It replaces legacy `sfdx force:*` syntax with clear noun-verb commands (`sf org login`, `sf project deploy`, `sf apex run test`, `sf data query`).',
    whyNeeded:
      'Repeatable scripted CLI commands eliminate manual clicks, power headless GitHub Actions / GitLab CI pipelines, and guarantee every deployment runs identical validation and test flags.',
    businessUseCase:
      'A developer authenticates a CI runner using **JWT Bearer Flow** (`sf org login jwt`), runs a check-only validation deploy (`--dry-run`) with `--test-level RunLocalTests`, and saves JUnit test reports for the PR.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Authenticate cleanly (interactive locally, JWT in CI)',
        explanation:
          'Use `sf org login web` locally with an alias (`--alias my-dev`) and `sf org login jwt` or `sf org login sfdx-url` (stored securely as CI secrets) in automation.',
      },
      {
        stepNumber: 2,
        title: 'Deploy & validate with explicit test levels',
        explanation:
          'Use `--dry-run` (validation only) before merging, and choose `RunSpecifiedTests` or `RunLocalTests` intentionally.',
      },
      {
        stepNumber: 3,
        title: 'Retrieve & query cleanly',
        explanation:
          'Use `sf project retrieve start` to pull declarative sandbox changes into Git and `sf data query` to verify post-deploy data states.',
      },
    ],
    codeExample: {
      language: 'bash',
      title: 'Everyday Modern Salesforce CLI (`sf`) Commands',
      source: `# Authenticate sandbox locally
sf org login web --instance-url https://test.salesforce.com --alias qa-sbx

# Validate deployment WITHOUT committing changes (dry-run)
sf project deploy start --source-dir force-app --target-org qa-sbx \\
  --dry-run --test-level RunLocalTests --wait 30

# Run specific Apex tests with code coverage output
sf apex run test --tests AccountServiceTest --target-org qa-sbx \\
  --code-coverage --result-format human --wait 10`,
    },
    realWorldApplication:
      'In CI/CD, use `--json` output with `jq` (or native JUnit format `--junit`) so pipelines fail loudly and render readable PR test summaries.',
    behindTheScenes:
      'Using **Quick Deploy** (`sf project deploy quick`) after a recent passing validation (`--dry-run`) skips re-running Apex tests during the actual production cutover window!',
    limitsAndSecurity:
      'Never commit private `.key` files for JWT Bearer authentication or print `SFDX_AUTH_URL` tokens to CI build logs.',
    commonMistakes: [
      'Using deprecated `sfdx force:source:deploy` commands in new CI pipelines instead of modern `sf` commands.',
      'Running `--test-level NoTestRun` in production (Salesforce rejects it for Apex deployments).',
    ],
    bestPractices: [
      'Always pass explicit `--target-org` in scripts—never rely on implicit default org aliases in CI.',
      'Use `--dry-run` validations on Pull Requests to catch deployment errors before merge.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Which `sf` authentication method is recommended for headless CI/CD pipelines?',
        answer:
          'OAuth 2.0 **JWT Bearer Flow** (`sf org login jwt`) using a Connected App / External Client App with a certificate stored securely in CI secrets—no interactive browser login or rotating user passwords required.',
      },
      {
        difficulty: 'BASIC',
        question: 'What does passing `--dry-run` to `sf project deploy start` do?',
        answer:
          'It runs a validation-only deployment against the target org (compiling metadata and executing specified Apex tests) without saving or modifying any metadata in the org.',
      },
    ],
    handsOnExercise:
      'Write a 4-line shell script that runs a dry-run validation deploy against `--target-org` and prints the deployment status cleanly in JSON.',
    knowledgeCheck: {
      question: 'Which feature lets you deploy a previously validated deployment to Production without re-running Apex tests?',
      options: ['Force Deploy', 'Quick Deploy (`sf project deploy quick`)', 'Scratch Push', 'Metadata Reset'],
      correctIndex: 1,
      explanation:
        'A passing check-only validation can be promoted via Quick Deploy within its validity window, dramatically shrinking production release windows.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/cli_reference_project_commands_unified.htm',
      ],
    },
  },
  {
    slug: 'git-version-control-branching',
    moduleNumber: 10,
    title: 'Git Branching, PRs & Release Workflows',
    summary:
      'Design clean Salesforce Git branching strategies (GitHub Flow / Release Branches), Pull Request gates, and conflict resolution habits.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      'A **Git branching strategy** defines how developers collaborate on Salesforce metadata without trampling each other. Teams commonly choose **Trunk-Based / GitHub Flow** (short-lived feature branches → `main`) or **Environment Release Branches** (`develop`, `release/*`, `main`) with mandatory Pull Request reviews.',
    whyNeeded:
      'Long-lived sandbox branches diverge rapidly, causing painful XML merge conflicts in profiles, permission sets, flows, and flexipages right before release day.',
    businessUseCase:
      'A team protects `main` with branch rules: no direct pushes, minimum 1 peer approval, passing PMD/Code Analyzer check, and green delta validation deploy to QA before merging.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Keep feature branches short-lived & atomic',
        explanation:
          'One Jira ticket = one small branch (`feat/case-sla-flow`). Rebase or merge from `main` regularly to resolve tiny conflicts early.',
      },
      {
        stepNumber: 2,
        title: 'Review XML diffs intentionally in Pull Requests',
        explanation:
          'Check Flow element versions, Permission Set scope, `with sharing` keywords, bulkification, and new Apex tests before approving.',
      },
      {
        stepNumber: 3,
        title: 'Tag every production release immutably',
        explanation:
          'Create annotated Git tags (e.g., `v2.4.0`) on every Production deploy commit for crisp audit trails and hotfix branching.',
      },
    ],
    codeExample: {
      language: 'text',
      title: 'Clean Salesforce Feature-to-Release Git Flow',
      source: `main (production mirror, protected, tagged v1.0.0 -> v1.1.0)
  \\-- feat/opp-discount-guard  --> PR + CI validate + review --> merge to main
  \\-- fix/case-null-pointer    --> PR + CI validate + review --> merge to main
  \\-- release/2026-q1 (optional staging/UAT freeze branch)`,
    },
    realWorldApplication:
      'Never commit full bloated `Admin.profile-meta.xml` diffs if you only added one custom field—use **Permission Sets** and delta tooling (`sfdx-git-delta`) to keep PRs crisp.',
    behindTheScenes:
      'Git stores immutable commit hashes representing the exact tree of metadata deployed to each environment—providing SOX/SOC2-ready change traceability out of the box.',
    limitsAndSecurity:
      'Enable **GitHub Secret Scanning / Push Protection** and branch protection rules so credentials and unreviewed code cannot bypass controls into `main`.',
    commonMistakes: [
      'Running long-lived "sandbox branches" (e.g., `dev`, `qa`, `uat`, `prod`) and cherry-picking wildly until environments drift out of sync.',
      'Blindly clicking "Accept Both Changes" during XML merge conflicts, creating duplicate `<fields>` or invalid Flow XML.',
    ],
    bestPractices: [
      'Merge small PRs daily instead of hoarding 3-week mega-branches.',
      'Require green automated tests + static analysis before allowing PR merge.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why do Salesforce teams prefer Permission Sets over Profiles when working in Git?',
        answer:
          'Profiles are huge monolithic XML files touched by nearly every change, causing constant merge conflicts and accidental permission regressions. Permission Sets are small, modular, capability-scoped files that merge cleanly in Git.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why should you keep feature branches short-lived in Salesforce projects?',
        answer:
          'Long-lived branches drift away from `main`, compounding XML merge conflicts across Flows, layouts, and shared classes and making code reviews harder and riskier.',
      },
    ],
    handsOnExercise:
      'Define branch protection rules for a Salesforce GitHub repository (`main` + `feat/*` + `hotfix/*`) specifying required reviewers, status checks, and release tagging.',
    knowledgeCheck: {
      question: 'Which Git practice best prevents unreviewed or broken Salesforce code from entering the `main` branch?',
      options: [
        'Allowing everyone to force-push to `main`',
        'Branch protection requiring Pull Request approval and passing CI checks',
        'Keeping one giant 6-month feature branch',
        'Committing directly from Production',
      ],
      correctIndex: 1,
      explanation:
        'Branch protection rules enforce peer review and automated CI verification (static analysis, validation deploy, Apex tests) before any commit reaches `main`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_source_file_format.htm',
      ],
    },
  },
  {
    slug: 'metadata-api-package-xml',
    moduleNumber: 10,
    title: 'Metadata API, Source Format & package.xml',
    summary:
      'Manage selective deployments, API versions, destructive changes, and metadata dependencies using `package.xml` and delta packaging.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 16,
    isPublicSample: false,
    conceptDefinition:
      'The **Salesforce Metadata API** retrieves and deploys org customizations declaratively (objects, fields, Flows, Apex, LWCs, Permission Sets). A **`package.xml`** manifest lists exactly which metadata types and members to include, while **`destructiveChanges.xml`** handles safe deletions.',
    whyNeeded:
      'Even in modern source-driven repos, deploying *only* changed components (delta deployments) slashes deploy times from 40 minutes to 2 minutes and avoids accidentally touching unrelated metadata.',
    businessUseCase:
      'A GitHub Action runs `sfdx-git-delta` between the previous release tag and `HEAD`, generating a lean `package.xml` containing only modified Apex classes, LWCs, and fields plus a `destructiveChangesPost.xml` for deleted obsolete items.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Declare exact members over wildcards where possible',
        explanation:
          'Avoid deploying `*` across massive orgs unintentionally; list exact `<members>` or generate manifests automatically from Git diffs.',
      },
      {
        stepNumber: 2,
        title: 'Understand Pre vs. Post destructive changes',
        explanation:
          '`destructiveChangesPre.xml` deletes obsolete components *before* deploy (useful when replacing a conflicting constraint). `destructiveChangesPost.xml` deletes deprecated fields/classes *after* references are removed.',
      },
      {
        stepNumber: 3,
        title: 'Track non-deployable / manual post-install steps',
        explanation:
          'Certain org settings or runtime data (Custom Settings rows, Scheduled jobs, External Credential secrets) require documented post-deploy scripts or runbooks.',
      },
    ],
    codeExample: {
      language: 'xml',
      title: 'Selective package.xml Manifest Example',
      source: `<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
  <types>
    <members>OpportunityService</members>
    <members>OpportunityServiceTest</members>
    <name>ApexClass</name>
  </types>
  <types>
    <members>Account.ERP_Customer_Id__c</members>
    <name>CustomField</name>
  </types>
  <version>60.0</version>
</Package>`,
    },
    realWorldApplication:
      'Use **`sf project deploy start --manifest package.xml --post-destructive-changes destructiveChangesPost.xml`** to remove dead metadata cleanly in CI/CD.',
    behindTheScenes:
      'Salesforce resolves dependencies automatically within one deployment package—but if a new field isn’t referenced or included alongside a Flow that uses it, deployment fails atomically with no partial corruption.',
    limitsAndSecurity:
      'Metadata API deployments are **atomic** in production by default (if one component or test fails, the entire deploy rolls back cleanly). Remember to update **Field-Level Security** via Permission Sets—new fields are invisible unless explicitly granted!',
    commonMistakes: [
      'Deploying a new `CustomField` without including the Permission Set granting read/edit access.',
      'Attempting to delete an Apex class still referenced by a Flow or active Schedule using `destructiveChangesPre.xml`.',
    ],
    bestPractices: [
      'Generate delta `package.xml` manifests automatically from Git commits instead of hand-editing huge XML lists.',
      'Always keep `<version>` aligned with `sfdx-project.json`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you use `destructiveChangesPost.xml` instead of `destructiveChangesPre.xml`?',
        answer:
          'Use `destructiveChangesPost.xml` when deleting a field or class that is still referenced by *existing* metadata in the target org—you deploy the updated code removing the reference first, then delete the obsolete component safely afterward.',
      },
      {
        difficulty: 'BASIC',
        question: 'Are Salesforce Metadata API deployments to Production atomic?',
        answer:
          'Yes—by default, a failed component compilation or failing Apex test rolls back the entire Production deployment so the org is never left half-updated.',
      },
    ],
    handsOnExercise:
      'Write a `package.xml` manifest that deploys 1 Apex class, 1 LWC bundle (`LightningComponentBundle`), 1 Custom Field, and 1 Permission Set at API version `60.0`.',
    knowledgeCheck: {
      question: 'Which metadata component must accompany a new Custom Field deployment so users can actually view and edit that field?',
      options: ['Apex Trigger', 'Permission Set (or Profile) FLS entry', 'Static Resource', 'Remote Site Setting'],
      correctIndex: 1,
      explanation:
        'Deploying a Custom Field creates the schema column, but users cannot read or edit it until Field-Level Security (FLS) is granted via a Permission Set (recommended) or Profile.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.api_meta.meta/api_meta/meta_intro.htm',
      ],
    },
  },
  {
    slug: 'salesforce-ci-cd-pipelines',
    moduleNumber: 10,
    title: 'Salesforce CI/CD Pipelines & Quality Gates',
    summary:
      'Build automated PR validation and promotion pipelines running linting, PMD/Code Analyzer, LWC Jest tests, and Apex validation deploys.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A **Salesforce CI/CD pipeline** automates every quality gate from Pull Request to Production: **lint & format checks** (ESLint/Prettier), **static security/quality analysis** (PMD / Salesforce Code Analyzer), **LWC Jest unit tests**, **delta validation deploy** (`--dry-run`), and **controlled promotion** through QA → UAT → Production.',
    whyNeeded:
      'Humans forget manual steps under deadline pressure; automated pipelines catch missing tests, SOQL-in-loops, broken Flow references, and formatting drift within minutes on every PR.',
    businessUseCase:
      'Every GitHub PR triggers a workflow running Prettier check, ESLint, `npm test` (LWC Jest), `sf code-analyzer run`, and `sf project deploy start --dry-run` against a staging sandbox using JWT auth.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Run fast local-only checks first (Fail Fast)',
        explanation:
          'Prettier, ESLint, LWC Jest, and static analysis run in seconds inside the CI runner without consuming Salesforce org API time.',
      },
      {
        stepNumber: 2,
        title: 'Validate delta deploy against target Sandbox',
        explanation:
          'Generate delta manifest from Git diff, run `--dry-run --test-level RunLocalTests` (or `RunSpecifiedTests` for rapid PR feedback), and post results back to the PR.',
      },
      {
        stepNumber: 3,
        title: 'Promote deterministically with approvals',
        explanation:
          'Merge to `main` deploys to QA/UAT automatically; Production deploys require explicit manual release approval and tag creation.',
      },
    ],
    codeExample: {
      language: 'yaml',
      title: 'Minimal GitHub Actions CI Quality-Gate Sketch',
      source: `name: Salesforce PR Validation
on: [pull_request]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: npm ci && npm run lint && npm test   # ESLint + LWC Jest
      - name: Authenticate & Dry-Run Deploy
        run: |
          echo "$SF_JWT_KEY" > server.key
          sf org login jwt --client-id "$SF_CLIENT_ID" --jwt-key-file server.key \\
            --username "$SF_USERNAME" --instance-url https://test.salesforce.com --alias ci
          sf project deploy start --source-dir force-app --target-org ci \\
            --dry-run --test-level RunLocalTests --wait 30
          rm -f server.key`,
    },
    realWorldApplication:
      'Store secrets (`SF_JWT_KEY`, `SF_CLIENT_ID`, `SF_USERNAME`) exclusively in encrypted GitHub Environment Secrets, and always `rm -f server.key` in an `if: always()` cleanup step.',
    behindTheScenes:
      'Separating fast static checks (Jest/ESLint/PMD) from slower org deployments reduces queue congestion and cuts average developer feedback time dramatically.',
    limitsAndSecurity:
      'Use **separate Connected Apps / Integration Users** for Staging vs. Production environments so a compromised sandbox runner can never touch Production.',
    commonMistakes: [
      'Running full-org deployments on every tiny PR instead of delta packaging.',
      'Storing plaintext Production JWT keys inside the repository or printing environment secrets in logs.',
    ],
    bestPractices: [
      'Enforce manual approval gates (GitHub Environments) before Production deployment jobs.',
      'Archive JUnit test reports and coverage artifacts on every CI run.',
    ],
    interviewQuestions: [
      {
        difficulty: 'ADVANCED',
        question: 'Order the stages of a reliable Salesforce CI/CD pipeline from fastest to slowest.',
        answer:
          '1) Format & lint (Prettier, ESLint), 2) Static security/code analysis (PMD / Code Analyzer), 3) Local LWC Jest tests, 4) Delta dry-run validation deploy + Apex tests in Sandbox, and 5) Approved Production deploy / Quick Deploy with post-deploy smoke checks.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should Staging and Production CI/CD pipelines use separate Integration Users and secrets?',
        answer:
          'Environment isolation limits blast radius: a bug or compromised secret in a lower-environment PR validation pipeline cannot deploy to or access Production data.',
      },
    ],
    handsOnExercise:
      'Draft a GitHub Actions workflow split into two jobs (`static-and-jest` and `validate-sandbox`) using GitHub Environment protection for Production.',
    knowledgeCheck: {
      question: 'Which CI/CD step runs fastest and requires NO Salesforce org authentication?',
      options: [
        'RunLocalTests Apex validation deploy',
        'ESLint, Prettier & LWC Jest unit tests',
        'Full Copy Sandbox refresh',
        'Quick Deploy to Production',
      ],
      correctIndex: 1,
      explanation:
        'Linting, formatting, and LWC Jest tests run locally inside the CI runner in seconds without calling any Salesforce org, enabling fast failure feedback.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_ci_intro.htm',
      ],
    },
  },
  {
    slug: 'salesforce-testing-strategy',
    moduleNumber: 10,
    title: 'Testing Strategy, Factories & Callout Mocks',
    summary:
      'Move past chasing 75% coverage with meaningful assertions, Test Data Factories, bulk 200-row tests, `System.runAs()`, and `HttpCalloutMock`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce requires **≥ 75% Apex code coverage** to deploy to Production, but true quality comes from **meaningful assertions** (`Assert.areEqual`), isolated synthetic test data (**never `SeeAllData=true`**), **Test Data Factories**, **bulk 200-record tests**, **persona testing (`System.runAs`)**, and **`HttpCalloutMock`**.',
    whyNeeded:
      'A test class with zero assertions can hit 95% coverage and still ship completely broken calculations, security leaks, or SOQL-in-loop crashes to Production.',
    businessUseCase:
      'A team builds `TestDataFactory` with sensible defaults, writes every trigger test for 200 records inside `Test.startTest()`/`Test.stopTest()`, verifies restricted profiles via `System.runAs(standardUser)`, and mocks external APIs cleanly.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Isolate data with `@TestSetup` & Test Data Factories',
        explanation:
          'Generate reusable base records once per test class inside `@TestSetup` (rolled back after every test method) using a shared `TestDataFactory` helper.',
      },
      {
        stepNumber: 2,
        title: 'Reset governor limits with `Test.startTest()` / `Test.stopTest()`',
        explanation:
          'Wrap the exact operation under test; `Test.stopTest()` also forces all asynchronous `Queueable`, `@future`, and `Batch` jobs queued inside to finish synchronously so you can assert their results!',
      },
      {
        stepNumber: 3,
        title: 'Test positive, negative, bulk (200+), and security paths',
        explanation:
          'Use modern `Assert` class methods (`Assert.areEqual`, `Assert.isTrue`, `Assert.fail`) and test unauthorized personas with `System.runAs()`.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Modern Apex Unit Test Pattern With Assert & Test.stopTest',
      source: `@IsTest
private class AccountServiceTest {
    @TestSetup
    static void setupData() {
        List<Account> accs = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accs.add(new Account(Name = 'Test Co ' + i));
        }
        insert accs;
    }

    @IsTest
    static void bulkUpdateAppliesTierCleanly() {
        List<Account> accs = [SELECT Id, Name FROM Account];
        Test.startTest();
        AccountService.markEnterpriseTier(accs);
        Test.stopTest();

        List<Account> updated = [SELECT Tier__c FROM Account];
        Assert.areEqual(200, updated.size(), 'All 200 accounts should remain present');
        Assert.areEqual('Enterprise', updated[0].Tier__c, 'Tier should be updated');
    }
}`,
    },
    realWorldApplication:
      'Use `Assert.areEqual(expected, actual, msg)` (modern `System.Assert` class) over legacy `System.assertEquals` for clearer diagnostics and failure messages.',
    behindTheScenes:
      'All data inserted during `@TestSetup` and inside `@IsTest` methods is completely isolated from Production data and automatically rolled back when each test finishes.',
    limitsAndSecurity:
      'Avoid `@IsTest(SeeAllData=true)`—it creates flaky tests coupled to random Production/Sandbox records and breaks Scratch Org CI runs.',
    commonMistakes: [
      'Writing "coverage-only" tests with no `Assert.*` calls.',
      'Testing only 1 record instead of 200 records (missing SOQL/DML-in-loop failures completely).',
    ],
    bestPractices: [
      'Name test methods clearly by behavior and expected outcome (`blocksUnauthorizedDelete`).',
      'Always test negative error paths (invalid inputs, 500 HTTP mock responses, missing FLS).',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'What two critical things happen when you wrap code between `Test.startTest()` and `Test.stopTest()`?',
        answer:
          '1) Inside the block, Salesforce grants a **fresh set of governor limits** dedicated to the code under test. 2) `Test.stopTest()` forces any asynchronous Apex (`@future`, `Queueable`, `Batch`) enqueued inside to execute synchronously so assertions can verify async outcomes.',
      },
      {
        difficulty: 'BASIC',
        question: 'Why is `@IsTest(SeeAllData=true)` considered an anti-pattern?',
        answer:
          'It couples tests to mutable org data, making them flaky across sandboxes and failing completely in empty scratch orgs used by CI/CD pipelines.',
      },
    ],
    handsOnExercise:
      'Convert a 1-record test without assertions into a `@TestSetup` 200-record bulk test using modern `Assert.*` statements and a negative `System.runAs()` check.',
    knowledgeCheck: {
      question: 'Which statement allows an Apex unit test to assert the results of a `Queueable` job enqueued inside the test?',
      options: [
        'System.sleep(5000)',
        'Test.stopTest()',
        'Database.commit()',
        '@TestVisible',
      ],
      correctIndex: 1,
      explanation:
        'Calling `Test.stopTest()` executes asynchronous jobs enqueued between `Test.startTest()` and `Test.stopTest()` synchronously before the next line of assertions runs.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_testing_best_practices.htm',
      ],
    },
  },
];

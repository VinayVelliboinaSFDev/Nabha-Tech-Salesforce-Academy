import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 11 — Module 5 (Salesforce Flows & Automation, Part 1 of 2):
 * 6 complete, reviewed lessons. Total honest count after Batch 11: 57 / 120 (47.5%).
 */
export const BATCH_11_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'salesforce-automation-overview',
    moduleNumber: 5,
    title: 'Automation History: Workflow Rules, Process Builder & Flow',
    summary:
      'Understand Salesforce’s automation evolution, deprecated legacy tools (Workflow Rules & Process Builder), and why Flow Builder is the declarative standard.',
    level: 'BEGINNER',
    estimatedMinutes: 15,
    isPublicSample: true,
    conceptDefinition:
      'Salesforce has consolidated legacy declarative automation—**Workflow Rules** and **Process Builder** (both deprecated/retired for new creation)—into **Flow Builder**, which supports Before-Save, After-Save, Screen, Scheduled, and Autolaunched automation cleanly.',
    whyNeeded:
      'Legacy orgs often contain overlapping Workflow Rules, Process Builders, and Flows firing on the same object, causing unpredictable field overwrites, extra trigger re-fires, and CPU timeouts.',
    businessUseCase:
      'During a technical-debt audit, an architect migrates 14 legacy Workflow Rules and 3 Process Builders on `Opportunity` into two clean Record-Triggered Flows (one Before-Save, one After-Save).',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Inventory legacy automation on each object',
        explanation:
          'List all active Workflow Rules, Process Builders, Flows, and Apex triggers per SObject.',
      },
      {
        stepNumber: 2,
        title: 'Consolidate field updates into Before-Save Flow',
        explanation:
          'Same-record field updates run much faster without triggering an extra DML save.',
      },
      {
        stepNumber: 3,
        title: 'Use After-Save Flow or Apex for related records & callouts',
        explanation:
          'Deactivate legacy Workflow Rules and Process Builders only after regression testing.',
      },
    ],
    realWorldApplication:
      'Always label Workflow Rules and Process Builder as **legacy/deprecated**—never build new automation on them.',
    behindTheScenes:
      'Workflow Rule field updates re-run `before` and `after` triggers inside the same save transaction, whereas Before-Save Flows update values before the initial DB save with zero re-fire.',
    limitsAndSecurity:
      'Flows and Apex share the **same** per-transaction governor limits (100 SOQL, 150 DML, 10s sync CPU).',
    commonMistakes: [
      'Mixing active Process Builders, Flows, and Apex triggers mutating the same fields.',
      'Assuming retiring a Workflow Rule automatically migrates its time-based pending actions.',
    ],
    bestPractices: [
      'Build all new declarative automation exclusively in Flow Builder.',
      'Use Flow Trigger Explorer to inspect execution order across Flows on one object.',
      'Follow the Migrate to Flow tool carefully and test every migrated rule.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which two legacy Salesforce automation tools have been superseded by Flow Builder?',
        answer:
          'Workflow Rules and Process Builder. Both are retired/deprecated for creating new automation; Flow Builder is Salesforce’s strategic declarative tool.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why are Before-Save Flows faster than Workflow Rule field updates?',
        answer:
          'Before-Save Flows mutate the record in memory before the initial DB save, avoiding an extra DML save and avoiding re-firing Apex triggers.',
      },
    ],
    handsOnExercise:
      'Audit a fictional `Case` object with 3 Workflow field updates and 1 Process Builder, and map how you would consolidate them into Flow Builder.',
    knowledgeCheck: {
      question: 'Which tool is Salesforce’s modern standard for declarative automation?',
      options: ['Workflow Rules', 'Process Builder', 'Flow Builder', 'Visualforce Actions'],
      correctIndex: 2,
      explanation:
        'Flow Builder replaces both Workflow Rules and Process Builder as Salesforce’s unified declarative automation tool.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow.htm',
      ],
    },
  },
  {
    slug: 'screen-flows-guided-processes',
    moduleNumber: 5,
    title: 'Screen Flows & Guided Business Processes',
    summary:
      'Design interactive step-by-step wizards using Screen Flows with input validation, reactive screen components, and Fault Paths.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A **Screen Flow** provides an interactive multi-step user interface embedded on Lightning pages, Experience Cloud sites, or quick actions. It guides users through complex business processes with conditional inputs, validation formulas, and DML calls.',
    whyNeeded:
      'Free-form editing of 40 fields on a record page leads to incomplete data. A Screen Flow captures exactly the right fields step-by-step for a specific task (e.g., onboarding a customer or logging a refund).',
    businessUseCase:
      'A support agent clicks **Issue Refund**, enters the reason and amount in a validated 2-step Screen Flow, and the flow creates a `Refund_Request__c` record and links it to the `Case`.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define input variables (e.g., `recordId`)',
        explanation:
          'Mark `recordId` as **Available for input** so Quick Actions automatically pass the current record’s ID.',
      },
      {
        stepNumber: 2,
        title: 'Add Screen components & validation formulas',
        explanation:
          'Validate input constraints immediately on each screen before executing DML.',
      },
      {
        stepNumber: 3,
        title: 'Attach Fault Paths to every DML/Get element',
        explanation:
          'Show a friendly recovery screen displaying `$Flow.FaultMessage` instead of an unhandled crash banner.',
      },
    ],
    realWorldApplication:
      'Keep DML elements grouped at the end of the wizard (or commit cleanly after final confirmation) so users can click **Previous** safely without creating orphan records.',
    behindTheScenes:
      'Each Screen pauses the Flow interview and commits any pending transaction state before waiting for user input.',
    limitsAndSecurity:
      'By default, Screen Flows run in **User Context with Sharing**—respecting the user’s CRUD, FLS, and Record-Level Sharing (only escalate to System Context deliberately with security review).',
    commonMistakes: [
      'Forgetting to mark `recordId` as `Available for input`.',
      'Omitting Fault Paths on Create/Update elements, exposing raw error emails.',
      'Inserting records before the final wizard screen when users might cancel.',
    ],
    bestPractices: [
      'Use clear step labels, inline validation messages, and graceful Fault Paths.',
      'Embed reusable Subflows for shared backend logic.',
      'Default to User Context for maximum least-privilege safety.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What exact variable configuration allows a Quick Action to pass the current Record ID into a Screen Flow?',
        answer:
          'A Text variable named exactly `recordId` with **Available for input** checked.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you avoid placing a `Create Records` element before the user finishes a multi-screen wizard?',
        answer:
          'Because each Screen element commits a transaction boundary; if the user cancels on Screen 3, the record inserted on Screen 1 stays behind as an orphan.',
      },
    ],
    handsOnExercise:
      'Design a 2-screen Quick Action Flow on `Account` that collects a new `Contact` with email validation and displays a Fault Path error screen if a duplicate rule blocks save.',
    knowledgeCheck: {
      question: 'Which running context do Screen Flows use by default?',
      options: [
        'System Context Without Sharing',
        'User Context',
        'Guest Superuser Context',
        'Asynchronous Context',
      ],
      correctIndex: 1,
      explanation:
        'Screen Flows run in User Context by default, enforcing the running user’s CRUD, FLS, and sharing rules.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_build_screens.htm',
      ],
    },
  },
  {
    slug: 'scheduled-triggered-flows',
    moduleNumber: 5,
    title: 'Scheduled-Triggered Flows & Batch Behaviour',
    summary:
      'Run recurring declarative automation over filtered record batches automatically without writing Scheduled Apex or Batch classes.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'A **Schedule-Triggered Flow** runs automatically at a configured date, time, and frequency (Once, Daily, Weekly). When configured with an object and entry criteria, Salesforce automatically queries matching records and runs the flow interview **in bulkified batches of 200**.',
    whyNeeded:
      'Many recurring maintenance tasks—sending stale-opportunity reminders or closing expired trials—are simple enough for admins to own declaratively without maintaining custom Apex CRON code.',
    businessUseCase:
      'Every morning at 7:00 AM, a Schedule-Triggered Flow finds all open `Opportunity` records with `CloseDate < TODAY` and posts a reminder task for the owner.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Set Start Date, Time & Frequency',
        explanation:
          'Runs in the org’s default time zone; choose Once, Daily, or Weekly.',
      },
      {
        stepNumber: 2,
        title: 'Filter tightly in Start entry conditions',
        explanation:
          'Always filter with indexed fields so you never iterate across unnecessary millions of records.',
      },
      {
        stepNumber: 3,
        title: 'Write logic for a SINGLE `$Record`',
        explanation:
          'Salesforce automatically bulkifies interviews across batches of 200 matching records—never add a redundant `Get Records` for the entire object!',
      },
    ],
    realWorldApplication:
      'Remember that Schedule-Triggered Flows support up to **250,000** scheduled flow interviews per 24 hours (shared with org limits)—for multi-million-row jobs, use Batch Apex.',
    behindTheScenes:
      'Each record matching the Start condition spawns one interview, grouped and bulkified internally by Salesforce in chunks of 200.',
    limitsAndSecurity:
      'Runs in **System Context Without Sharing** under the Automated Process / org default workflow user. Keep entry filters strict and verify outbound email volume limits.',
    commonMistakes: [
      'Using an unfiltered Start condition and then filtering inside a Decision element (wastes interview limits!).',
      'Adding a `Get Records` for all records of the same object inside a single-record interview.',
    ],
    bestPractices: [
      'Put all filtering criteria directly in the Start element.',
      'Use Batch Apex when processing millions of records or needing custom `Finalizer` retry logic.',
      'Monitor scheduled runs under Setup → Scheduled Jobs and Paused and Failed Flow Interviews.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How does Salesforce bulkify a Schedule-Triggered Flow with an object configured on the Start element?',
        answer:
          'Salesforce queries all matching records and automatically executes the single-record flow interviews in bulkified batches of 200.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'When should you pick Batch Apex instead of a Schedule-Triggered Flow?',
        answer:
          'When processing millions of rows (up to 50M via `QueryLocator`), needing custom chunk sizes for callouts, or requiring `Database.Stateful` / complex retry handling.',
      },
    ],
    handsOnExercise:
      'Design a Daily Schedule-Triggered Flow finding stale `Lead` records (`Status = Open` and `LastModifiedDate < 14 days ago`) and explain what belongs in Start conditions.',
    knowledgeCheck: {
      question: 'In what batch size does Salesforce automatically execute Schedule-Triggered Flow interviews?',
      options: ['50', '100', '200', '500'],
      correctIndex: 2,
      explanation:
        'Salesforce bulkifies matching Schedule-Triggered Flow interviews into chunks of 200 records.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_considerations_trigger_schedule.htm',
      ],
    },
  },
  {
    slug: 'autolaunched-flows-subflows',
    moduleNumber: 5,
    title: 'Autolaunched Flows & Reusable Subflows',
    summary:
      'Eliminate duplicate Flow logic by extracting reusable Autolaunched Subflows with explicit input and output variables.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'An **Autolaunched Flow (No Trigger)** has no built-in UI or record trigger—it is invoked programmatically by other Flows (**Subflow** element), Apex, REST APIs, or buttons. It acts like a reusable function inside Flow Builder.',
    whyNeeded:
      'Copying identical error-logging, task-creation, or notification logic across 12 separate Flows guarantees drift and bugs whenever business rules change.',
    businessUseCase:
      'One `Log_Flow_Error` Autolaunched Subflow receives `flowName`, `recordId`, and `faultMessage` as inputs and creates an `Error_Log__c` record—reused on Fault Paths across every Flow in the org.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create an Autolaunched Flow with clear inputs/outputs',
        explanation:
          'Check **Available for input** for parameters and **Available for output** for return values.',
      },
      {
        stepNumber: 2,
        title: 'Call it from parent Flows using the Subflow element',
        explanation:
          'Pass variables cleanly without relying on global state.',
      },
      {
        stepNumber: 3,
        title: 'Remember recursion/bulkification rules',
        explanation:
          'Subflows execute inside the **same transaction** and share all governor limits with the calling Flow.',
      },
    ],
    realWorldApplication:
      'Note that **Before-Save** Record-Triggered Flows do **not** support calling Subflows—use After-Save Flows for Subflow orchestration.',
    behindTheScenes:
      'Invoking a Subflow pauses the parent interview, runs the child interview within the same transaction context, maps outputs back, and resumes the parent.',
    limitsAndSecurity:
      'Be aware of the **2,000 executed elements** per Flow interview limit—deeply nested Subflow loops count toward the same budget.',
    commonMistakes: [
      'Trying to call a Subflow from a Before-Save Record-Triggered Flow.',
      'Duplicating Fault Path logging across 10 Flows instead of using one shared Subflow.',
    ],
    bestPractices: [
      'Name Subflows with a clear prefix (e.g., `SUB_Log_Error`, `SUB_Create_Task`).',
      'Document every input and output variable’s Description field.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What is the primary benefit of using Autolaunched Subflows?',
        answer:
          'Modularity and reuse—common logic (like error logging or notifications) lives in one maintainable Flow instead of being duplicated across many parent Flows.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Do Subflows get their own fresh governor limits separate from the parent Flow?',
        answer:
          'No. Subflows run synchronously inside the same transaction and share all SOQL, DML, CPU, and executed-element limits.',
      },
    ],
    handsOnExercise:
      'Design a `SUB_Send_Error_Log` Autolaunched Subflow specifying its input variables and showing how two different parent Flows call it from Fault Paths.',
    knowledgeCheck: {
      question: 'Which Record-Triggered Flow type does NOT allow calling Subflows?',
      options: ['After-Save Flow', 'Before-Save (Fast Field Updates) Flow', 'Screen Flow', 'Schedule-Triggered Flow'],
      correctIndex: 1,
      explanation:
        'Before-Save Flows are restricted to fast same-record field updates and do not support Subflow calls.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_ref_elements_subflow.htm',
      ],
    },
  },
  {
    slug: 'flow-elements-collection-processing',
    moduleNumber: 5,
    title: 'Flow Elements, Loops & Bulk Collection Processing',
    summary:
      'Keep Flows bulk-safe using Assignment elements, collection variables, Collection Filter/Transform, and single bulk DML outside Loops.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'Flow Builder provides core logic elements: **Get/Create/Update/Delete Records**, **Decision**, **Assignment**, **Loop**, **Collection Filter**, and **Transform**. Like Apex, Flows must **never** place Get/Create/Update/Delete elements inside a Loop.',
    whyNeeded:
      'Putting `Update Records` inside a Flow Loop iterating over 200 Tasks hits the 150-DML governor limit instantly and crashes the user’s save.',
    businessUseCase:
      'When an Opportunity closes as Won, a Flow fetches all open `Tasks`, loops through them using `Assignment` to set `Status = Completed` and add each to `tasksToUpdate`, and executes **one** `Update Records` outside the Loop.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Query once into a Record Collection',
        explanation:
          'Fetch only needed records with `Get Records` before the Loop.',
      },
      {
        stepNumber: 2,
        title: 'Mutate & collect inside the Loop using Assignment',
        explanation:
          'Set field values on `Current Item`, then `Add` `Current Item` to a second `toUpdate` collection variable.',
      },
      {
        stepNumber: 3,
        title: 'Run ONE bulk DML element after the Loop',
        explanation:
          'Check `Is Null = false` on the collection before calling `Update Records` (consumes just 1 DML statement!).',
      },
    ],
    realWorldApplication:
      'Use modern **Collection Filter**, **Collection Sort**, and **Transform** elements to replace verbose manual Loops whenever possible—fewer executed elements and cleaner canvases!',
    behindTheScenes:
      'Every Flow interview caps **executed elements at 2,000**. Tight loops over large collections hit this element limit quickly; use Apex or `Transform` for heavy data shaping.',
    limitsAndSecurity:
      'Same limits apply: 100 SOQL, 150 DML, 10s sync CPU, plus 2,000 executed elements per interview.',
    commonMistakes: [
      'Placing `Get Records`, `Create Records`, or `Update Records` inside a Flow Loop.',
      'Forgetting the `Add` assignment into the output collection inside the Loop.',
      'Running `Update Records` on an empty collection without a null/empty guard.',
    ],
    bestPractices: [
      'Always collect mutated records into a separate collection and run DML once outside the Loop.',
      'Prefer `Collection Filter` and `Transform` over manual Loops where supported.',
      'Keep Flow canvases clean with clear element naming conventions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How do you bulkify record updates inside a Salesforce Flow Loop?',
        answer:
          'Modify fields on the loop’s current item with an `Assignment` element, add it to a separate Record Collection variable, and execute one `Update Records` element **after** the loop finishes.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What is the maximum number of executed elements allowed per Flow interview?',
        answer:
          '2,000 executed elements per interview.',
      },
    ],
    handsOnExercise:
      'Diagram the exact elements needed to close all open Tasks on a Closed Won Opportunity using 1 Get, 1 Loop, 2 Assignments, and 1 Update.',
    knowledgeCheck: {
      question: 'Which Flow element mutates variable values and appends items into a collection inside a Loop?',
      options: ['Decision', 'Assignment', 'Get Records', 'Wait'],
      correctIndex: 1,
      explanation:
        'The `Assignment` element updates fields on the current loop item and adds it to the target collection for bulk DML outside the loop.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://help.salesforce.com/s/articleView?id=sf.flow_build_logic_loop.htm',
      ],
    },
  },
  {
    slug: 'flow-invocable-apex-integration',
    moduleNumber: 5,
    title: 'Flow and Apex Integration (@InvocableMethod)',
    summary:
      'Extend Flow Builder cleanly with bulkified Apex actions using `@InvocableMethod` and `@InvocableVariable`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'An `@InvocableMethod` exposes a static Apex method as a declarative **Action** inside Flow Builder. It accepts a `List<Request>` and returns a `List<Response>` so Salesforce automatically bulkifies calls across all concurrent Flow interviews in a transaction.',
    whyNeeded:
      'When a Flow needs a capability Flow Builder lacks (like complex Map/Set deduplication, cryptographic hashing, or custom JSON parsing), Invocable Apex bridges the gap while keeping business orchestration admin-friendly.',
    businessUseCase:
      'An admin-managed onboarding Flow calls a single `DeduplicateAccountsAction` Invocable Apex method that uses `Set<String>` and `Map<String, Id>` internally to match incoming Leads against 200k Accounts.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create Request & Response inner classes with `@InvocableVariable`',
        explanation:
          'Mark required inputs with `required=true` and add clear `label` / `description` attributes for admins.',
      },
      {
        stepNumber: 2,
        title: 'Annotate a bulkified `public static List<Response>` method',
        explanation:
          'The returned `List<Response>` **must have the exact same size and order** as the input `List<Request>`.',
      },
      {
        stepNumber: 3,
        title: 'Call it from Flow Builder as an Action',
        explanation:
          'Attach a Fault Path on the Action element in case the Apex throws a handled exception.',
      },
    ],
    codeExample: {
      language: 'apex',
      title: 'Bulkified @InvocableMethod Wrapper Pattern',
      source: `public with sharing class DiscountCalculatorAction {
    public class Request {
        @InvocableVariable(required=true label='Amount')
        public Decimal amount;
    }
    public class Response {
        @InvocableVariable(label='Discounted Amount')
        public Decimal discountedAmount;
    }

    @InvocableMethod(label='Apply Standard Discount')
    public static List<Response> calculate(List<Request> requests) {
        List<Response> results = new List<Response>();
        for (Request req : requests) {
            Response res = new Response();
            res.discountedAmount = req.amount * 0.90;
            results.add(res);
        }
        return results;
    }
}`,
    },
    realWorldApplication:
      'Only **one** `@InvocableMethod` annotation is allowed per Apex class—create focused, single-responsibility Action classes.',
    behindTheScenes:
      'When 200 records trigger a Flow simultaneously, Salesforce batches all 200 inputs into one `List<Request>` passed to your single `@InvocableMethod` invocation.',
    limitsAndSecurity:
      'Respect the running context: enforce `WITH USER_MODE` / `as user` DML inside Invocable methods whenever user-level security applies.',
    commonMistakes: [
      'Putting two `@InvocableMethod` methods in the same Apex class (compile error!).',
      'Returning a `List<Response>` of a different length than the input `List<Request>`.',
      'Writing SOQL inside the `for (Request req : requests)` loop.',
    ],
    bestPractices: [
      'Always use inner `Request` / `Response` wrapper DTOs for future-proof multi-parameter signatures.',
      'Return responses in the exact same index order as incoming requests.',
      'Test Invocable Apex with a `List<Request>` containing 200 entries.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'How many `@InvocableMethod` annotations are allowed in a single Apex class?',
        answer:
          'Exactly ONE `@InvocableMethod` per Apex class.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must an `@InvocableMethod` accept a `List` and return a `List` of the same length?',
        answer:
          'So Salesforce can bulkify multiple concurrent Flow interviews into one invocation and correlate each output element directly back to the matching interview.',
      },
    ],
    handsOnExercise:
      'Create an Invocable Apex action that accepts a `List<Request>` of Account IDs and returns each Account’s open Case count in exact matching order.',
    knowledgeCheck: {
      question: 'Which annotation exposes inner wrapper properties to Flow Builder inputs and outputs?',
      options: ['@AuraEnabled', '@InvocableVariable', '@FlowField', '@InputOutput'],
      correctIndex: 1,
      explanation:
        '`@InvocableVariable` exposes fields on `Request` and `Response` wrapper classes directly in Flow Builder.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm',
      ],
    },
  },
];

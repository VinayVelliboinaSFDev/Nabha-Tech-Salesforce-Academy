import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 9 — Module 4 (Lightning Web Components, Part 1 of 2):
 * 6 complete, reviewed lessons. Total honest count after Batch 9: 46 / 120 (38.3%).
 */
export const BATCH_9_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'lwc-architecture-shadow-dom',
    moduleNumber: 4,
    title: 'LWC Architecture & Shadow DOM Basics',
    summary:
      'Understand standards-based Lightning Web Components, bundle structure (`.html`, `.js`, `.css`, `.js-meta.xml`), and Shadow DOM encapsulation.',
    level: 'BEGINNER',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'Lightning Web Components (LWC) is Salesforce’s modern UI framework built directly on W3C Web Standards (Custom Elements, Shadow DOM, ES Modules, Templates). Every component bundle consists of an HTML template, a JavaScript controller, an optional CSS stylesheet, and a `.js-meta.xml` exposure descriptor.',
    whyNeeded:
      'Legacy Aura relied on heavy proprietary abstractions that hurt browser performance. LWC delegates reactivity and encapsulation natively to the browser engine, delivering faster rendering and cleaner maintainability.',
    businessUseCase:
      'A sales team embeds a reusable `accountHealthCard` LWC onto Lightning Record Pages without its custom CSS leaking into standard Salesforce headers or sibling components.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Create the component bundle',
        explanation:
          'Match the exact camelCase folder name across `.html`, `.js`, `.css`, and `.js-meta.xml`.',
      },
      {
        stepNumber: 2,
        title: 'Expose targets in `.js-meta.xml`',
        explanation:
          'Set `<isExposed>true</isExposed>` and list targets such as `lightning__RecordPage` or `lightning__AppPage`.',
      },
      {
        stepNumber: 3,
        title: 'Respect Shadow DOM boundaries',
        explanation:
          'Query only internal nodes via `this.template.querySelector(...)` and theme components with CSS Custom Properties / SLDS styling hooks.',
      },
    ],
    codeExample: {
      language: 'html',
      title: 'Minimal LWC HTML Template',
      source: `<template>
    <lightning-card title="Account Summary" icon-name="standard:account">
        <div class="slds-p-horizontal_medium">
            <p class="slds-text-body_regular">{greeting}</p>
        </div>
    </lightning-card>
</template>`,
    },
    realWorldApplication:
      'Because CSS rules inside a component cannot pierce into child Shadow DOM trees, always use SLDS styling hooks (`--slds-c-*`) instead of fragile global overrides.',
    behindTheScenes:
      'Lightning Web Security (LWS) isolates namespaces safely in the browser while allowing native ES module imports and standard DOM APIs.',
    limitsAndSecurity:
      'Never construct raw HTML strings with unsanitized user input; LWC templates automatically escape bound expressions (`{value}`) to prevent XSS.',
    commonMistakes: [
      'Using `document.querySelector()` instead of `this.template.querySelector()`.',
      'Forgetting `<isExposed>true</isExposed>` in `.js-meta.xml` and wondering why the component is missing in App Builder.',
      'Attempting to override inner markup styles of a base `lightning-*` component directly via CSS selectors.',
    ],
    bestPractices: [
      'Use SLDS utility classes and styling hooks for consistent Lightning Experience theming.',
      'Keep component bundles focused and composable.',
      'Enable Light DOM only when third-party libraries strictly require global DOM access.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Which four files commonly make up an LWC component bundle?',
        answer:
          '`componentName.html` (template), `componentName.js` (controller), `componentName.css` (optional scoped styles), and `componentName.js-meta.xml` (deployment/target metadata).',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How does Shadow DOM affect querying elements inside an LWC?',
        answer:
          'Shadow DOM encapsulates the component template so `document.querySelector` cannot reach internal nodes. Use `this.template.querySelector` inside the component class instead.',
      },
    ],
    handsOnExercise:
      'Design an `accountBanner` LWC bundle listing its 4 files and the exact `.js-meta.xml` targets needed to place it on an Account Record Page.',
    knowledgeCheck: {
      question: 'Which file controls whether an LWC appears inside Lightning App Builder?',
      options: ['component.html', 'component.css', 'component.js-meta.xml', 'package.json'],
      correctIndex: 2,
      explanation:
        'Setting `<isExposed>true</isExposed>` and defining `<targets>` in `.js-meta.xml` makes the component available in Lightning App Builder.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/get-started-introduction.html',
      ],
    },
  },
  {
    slug: 'lwc-reactivity-decorators',
    moduleNumber: 4,
    title: 'Reactivity, @api, @track & @wire Decorators',
    summary:
      'Master modern LWC field reactivity and use `@api`, `@track`, and `@wire` accurately without unnecessary decorators.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: true,
    conceptDefinition:
      'In modern LWC, **all class fields are reactive by default** when reassigned. LWC provides three decorators: `@api` (public reactive property/method exposed to parents), `@wire` (reactive data binding to LDS or cacheable Apex), and `@track` (needed only when mutating nested properties inside objects or arrays in place).',
    whyNeeded:
      'Misusing `@track` clutters code while forgetting `@api` or immutable array reassignment causes stale UI renders.',
    businessUseCase:
      'A `dealSummary` LWC receives `@api recordId` from the Record Page and binds `@wire(getRecord, { recordId: \'$recordId\', fields })` so the UI updates automatically whenever the record changes.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Use plain fields for primitives & full reassignments',
        explanation:
          'Writing `this.status = \'Approved\';` re-renders automatically without `@track`.',
      },
      {
        stepNumber: 2,
        title: 'Add `@api` for public parent-to-child inputs',
        explanation:
          'Never mutate an `@api` property inside the child component (treat it as read-only owned by the parent).',
      },
      {
        stepNumber: 3,
        title: 'Use `$prop` inside `@wire` for reactive parameters',
        explanation:
          'Prefixing a parameter with `$` tells the wire adapter to re-fetch automatically whenever that property changes.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Modern LWC Decorators in Action',
      source: `import { LightningElement, api, wire, track } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';

export default class DealSummary extends LightningElement {
    @api recordId;
    @track filters = { stage: 'Open', minAmount: 0 };
    count = 0; // reactive by default!

    @wire(getRecord, { recordId: '$recordId', fields: ['Opportunity.Name'] })
    opportunity;
}`,
    },
    realWorldApplication:
      'Even better than `@track`, update arrays/objects immutably (`this.items = [...this.items, newItem]`) for predictable reactivity and easier debugging.',
    behindTheScenes:
      'LWC compiles decorators statically and tracks mutations via lightweight Proxy wrappers when `@track` is applied to objects/arrays.',
    limitsAndSecurity:
      'Wire adapters respect the running user’s CRUD, FLS, and sharing via Lightning Data Service (or your Apex method’s security enforcement).',
    commonMistakes: [
      'Mutating an `@api` property directly inside the child component.',
      'Forgetting the `$` prefix in `@wire(..., { recordId: \'$recordId\' })`.',
      'Adding `@track` unnecessarily to every primitive string/boolean field.',
    ],
    bestPractices: [
      'Reserve `@track` strictly for deep in-place mutations on objects/arrays.',
      'Prefer immutable spreads (`{ ...obj }`, `[...arr]`).',
      'Use getter/setter pairs on `@api` properties when reacting to parent updates.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Is `@track` required for a primitive `String` or `Integer` field to re-render the template?',
        answer:
          'No. In modern LWC, all primitive fields are reactive by default whenever reassigned. `@track` is only needed for deep in-place mutations of objects or arrays.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What does the `$` prefix do inside a `@wire` configuration object?',
        answer:
          'It marks the parameter as reactive so the wire adapter automatically re-invokes whenever that property’s value changes.',
      },
    ],
    handsOnExercise:
      'Convert a component that mutates `this.tags.push(val)` without `@track` so the UI updates reliably using immutable spread assignment.',
    knowledgeCheck: {
      question: 'Which decorator exposes a public property or method on a child LWC to its parent?',
      options: ['@track', '@wire', '@api', '@AuraEnabled'],
      correctIndex: 2,
      explanation:
        '`@api` exposes a public property or method on a component’s external contract.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/reactivity.html',
      ],
    },
  },
  {
    slug: 'lwc-parent-child-events',
    moduleNumber: 4,
    title: 'Parent-Child Props & CustomEvent Bubbling',
    summary:
      'Pass data down via `@api` properties and notify parents cleanly using standard DOM `CustomEvent` payloads.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'LWC enforces **unidirectional data flow**: parents pass data *down* to children through `@api` properties (or call `@api` methods), and children send notifications *up* by dispatching standard DOM `CustomEvent` instances.',
    whyNeeded:
      'Clear one-way communication prevents tangled two-way state bugs and makes child components reusable across multiple parent containers.',
    businessUseCase:
      'A `filterPanel` child dispatches `new CustomEvent(\'filterchange\', { detail: { region: \'EMEA\' } })`, and its parent `pipelineDashboard` refreshes the displayed table.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Pass data down with kebab-case HTML attributes',
        explanation:
          'An `@api accountName` property in JS is bound in parent HTML as `account-name={selectedName}`.',
      },
      {
        stepNumber: 2,
        title: 'Dispatch lowercase `CustomEvent` with `detail`',
        explanation:
          'Use lowercase, no-spaces event names (e.g., `selectrow`) and keep `detail` payloads primitive or cloned.',
      },
      {
        stepNumber: 3,
        title: 'Choose `bubbles` & `composed` deliberately',
        explanation:
          'Default `bubbles: false, composed: false` keeps events clean and encapsulated between direct parent and child.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Dispatching a CustomEvent from Child LWC',
      source: `import { LightningElement } from 'lwc';

export default class FilterBar extends LightningElement {
    handleApply() {
        const event = new CustomEvent('filterchange', {
            detail: { status: 'Open', region: 'APAC' }
        });
        this.dispatchEvent(event);
    }
}`,
    },
    realWorldApplication:
      'Use Lightning Message Service (LMS) rather than setting `bubbles: true, composed: true` globally when unrelated sibling components need to communicate.',
    behindTheScenes:
      'Parent templates attach listeners using the `on<eventname>` convention (for `filterchange`, write `onfilterchange={handleFilterChange}`).',
    limitsAndSecurity:
      'Avoid passing mutable parent objects directly in `detail` so listeners cannot accidentally mutate internal child state.',
    commonMistakes: [
      'Using uppercase letters in `CustomEvent` names (HTML attributes are lowercased!).',
      'Setting `bubbles: true, composed: true` everywhere and leaking internal events across Shadow DOM boundaries.',
      'Binding camelCase `accountName=` in parent HTML instead of kebab-case `account-name=`.',
    ],
    bestPractices: [
      'Keep event names lowercase with no uppercase or spaces.',
      'Stick to `bubbles: false, composed: false` for direct child-to-parent events.',
      'Document each component’s `@api` props and dispatched events cleanly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'If a child LWC defines `@api recordTitle`, how do you pass it in the parent HTML template?',
        answer:
          'Convert camelCase to kebab-case: `record-title={myTitle}`.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why should you normally avoid `composed: true` on CustomEvents in LWC?',
        answer:
          'Because `composed: true` allows the event to cross Shadow DOM boundaries, breaking encapsulation and coupling unrelated ancestor components.',
      },
    ],
    handsOnExercise:
      'Create a `searchBox` child dispatching a `searchchange` event with `{ detail: query }` and a parent template listening via `onsearchchange={handleSearch}`.',
    knowledgeCheck: {
      question: 'How does a parent LWC listen to a child event named `rowselect`?',
      options: [
        'handle-rowselect={fn}',
        'onrowselect={fn}',
        '@rowselect={fn}',
        'listen-rowselect={fn}',
      ],
      correctIndex: 1,
      explanation:
        'LWC follows the standard DOM listener convention: prefix the lowercase event name with `on` (`onrowselect`).',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/events-create-dispatch.html',
      ],
    },
  },
  {
    slug: 'lwc-lightning-message-service',
    moduleNumber: 4,
    title: 'Cross-DOM Messaging with LMS',
    summary:
      'Publish and subscribe across unrelated LWCs, Aura components, and Visualforce pages on the same Lightning page using Lightning Message Service (LMS).',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Lightning Message Service (LMS) is a lightweight pub/sub messaging bus inside Lightning Experience that lets unrelated components (siblings in different regions of a Record Page, App Page, or Console tab) communicate through a shared `LightningMessageChannel` metadata file.',
    whyNeeded:
      '`CustomEvent` only travels between ancestor/descendant components. When a sidebar filter LWC needs to update a chart LWC in a completely separate page region, LMS provides clean decoupled messaging.',
    businessUseCase:
      'Selecting an Account in a left-hand `accountSelector` LWC publishes `ACCOUNT_SELECTED__c`, updating both a `revenueChart` LWC and an `openCases` Aura component simultaneously.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define a `LightningMessageChannel` XML file',
        explanation:
          'Deploy `messageChannels/AccountSelected.messageChannel-meta.xml` describing the payload fields.',
      },
      {
        stepNumber: 2,
        title: 'Publish using `publish(this.messageContext, channel, payload)`',
        explanation:
          'Wire `MessageContext` in the publisher component before calling `publish`.',
      },
      {
        stepNumber: 3,
        title: 'Subscribe in `connectedCallback()` & unsubscribe in `disconnectedCallback()`',
        explanation:
          'Always unsubscribe on teardown to prevent memory leaks and duplicate callbacks on Console tabs.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Subscribing & Cleaning Up LMS in LWC',
      source: `import { LightningElement, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import ACCOUNT_CHANNEL from '@salesforce/messageChannel/AccountSelected__c';

export default class RevenueCard extends LightningElement {
    subscription = null;
    @wire(MessageContext) messageContext;

    connectedCallback() {
        if (!this.subscription) {
            this.subscription = subscribe(this.messageContext, ACCOUNT_CHANNEL, (msg) => {
                this.selectedId = msg.accountId;
            });
        }
    }

    disconnectedCallback() {
        unsubscribe(this.subscription);
        this.subscription = null;
    }
}`,
    },
    realWorldApplication:
      'For parent-child communication, always prefer `@api` + `CustomEvent`. Reserve LMS strictly for unrelated components across separate DOM trees.',
    behindTheScenes:
      'By default, `subscribe` receives messages only from the active Lightning application scope (`APPLICATION_SCOPE` can be opted into when listening across inactive console tabs).',
    limitsAndSecurity:
      'Keep LMS payloads small (record IDs, filter keys) rather than sending entire sensitive records over the shared browser bus.',
    commonMistakes: [
      'Forgetting to call `unsubscribe()` inside `disconnectedCallback()`.',
      'Using LMS for simple direct parent-child communication.',
      'Forgetting `@wire(MessageContext)` on the publishing or subscribing component.',
    ],
    bestPractices: [
      'Guard `if (!this.subscription)` before subscribing in `connectedCallback()`.',
      'Always clean up in `disconnectedCallback()`.',
      'Document every message channel’s payload fields in metadata.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should you use Lightning Message Service (LMS) instead of `CustomEvent`?',
        answer:
          'When communicating between unrelated sibling components in different regions of a Lightning page, or across LWC, Aura, and Visualforce.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must you call `unsubscribe()` in `disconnectedCallback()`?',
        answer:
          'To prevent memory leaks and stale ghost listeners receiving duplicate events after a component is removed from the DOM.',
      },
    ],
    handsOnExercise:
      'Write both the publisher (`publish(...)`) and subscriber (`subscribe(...)` + cleanup) methods for a `RegionFilterChanged__c` message channel.',
    knowledgeCheck: {
      question: 'Which wire adapter provides the context required for LMS `publish` and `subscribe` in LWC?',
      options: ['CurrentPageReference', 'MessageContext', 'LightningContext', 'UserContext'],
      correctIndex: 1,
      explanation:
        'Importing and wiring `MessageContext` from `lightning/messageService` gives the component the required LMS context.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/use-message-channel.html',
      ],
    },
  },
  {
    slug: 'lwc-lightning-data-service',
    moduleNumber: 4,
    title: 'Lightning Data Service & uiRecordApi',
    summary:
      'Read, create, update, and delete Salesforce records with zero Apex using Lightning Data Service (LDS) and shared browser caching.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Lightning Data Service (LDS) is Salesforce’s built-in client-side record cache and data layer exposed via `lightning/uiRecordApi` (`getRecord`, `createRecord`, `updateRecord`, `deleteRecord`) and base record form components.',
    whyNeeded:
      'Writing boilerplate Apex controllers just to read or update a single record adds maintenance overhead, Apex test requirements, and misses out on automatic cross-component cache synchronization.',
    businessUseCase:
      'When a user edits an Account’s `Rating` using `updateRecord`, every other LDS-powered component on the same Lightning Record Page refreshes automatically with zero extra Apex code.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Import schema field references',
        explanation:
          'Import `@salesforce/schema/Account.Name` instead of raw string names so Salesforce protects you from accidental field deletion or renames.',
      },
      {
        stepNumber: 2,
        title: 'Use `@wire(getRecord)` for reads',
        explanation:
          'LDS caches records in the browser and automatically enforces the user’s CRUD, FLS, and Record-Level Sharing.',
      },
      {
        stepNumber: 3,
        title: 'Call `updateRecord` / `createRecord` for single-record DML',
        explanation:
          'Pass `{ fields }` keyed by schema `fieldApiName` and handle promise errors cleanly with toast notifications.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Reading & Updating with uiRecordApi (Zero Apex)',
      source: `import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue, updateRecord } from 'lightning/uiRecordApi';
import NAME_FIELD from '@salesforce/schema/Account.Name';
import RATING_FIELD from '@salesforce/schema/Account.Rating';

export default class QuickRating extends LightningElement {
    @api recordId;

    @wire(getRecord, { recordId: '$recordId', fields: [NAME_FIELD, RATING_FIELD] })
    account;

    get accountName() {
        return getFieldValue(this.account.data, NAME_FIELD);
    }

    async markHot() {
        const fields = { Id: this.recordId, [RATING_FIELD.fieldApiName]: 'Hot' };
        await updateRecord({ fields });
    }
}`,
    },
    realWorldApplication:
      'Combine LDS with `notifyRecordUpdateAvailable([{ recordId }])` whenever an imperative Apex call mutates a record so LDS caches stay fresh.',
    behindTheScenes:
      'LDS deduplicates identical concurrent `getRecord` requests across multiple LWCs on the same page into a single network call and invalidates stale entries automatically.',
    limitsAndSecurity:
      'LDS enforces CRUD, FLS, and Sharing automatically—no extra Apex security boilerplate required. For bulk multi-record queries or complex transactions, use Apex instead.',
    commonMistakes: [
      'Using hardcoded string field names instead of `@salesforce/schema/*` imports.',
      'Writing custom Apex controllers just to load a single record’s Name and Status.',
      'Forgetting to call `notifyRecordUpdateAvailable` after imperative Apex updates.',
    ],
    bestPractices: [
      'Default to LDS / base record forms before writing custom Apex.',
      'Always use `getFieldValue()` to safely read nullable wired fields.',
      'Use `@salesforce/schema/*` imports for compile-time referential integrity.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'What are two major advantages of Lightning Data Service (LDS) over custom Apex?',
        answer:
          'Zero Apex code/tests to maintain for single-record CRUD, automatic CRUD/FLS/sharing enforcement, and a shared browser cache that keeps multiple components in sync.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you inform LDS that an imperative Apex method updated a record in the database?',
        answer:
          'Call `notifyRecordUpdateAvailable([{ recordId }])` from `lightning/uiRecordApi`.',
      },
    ],
    handsOnExercise:
      'Build a quick button handler using `updateRecord` and `@salesforce/schema/Case.Priority` to escalate a Case to `High` with zero Apex.',
    knowledgeCheck: {
      question: 'Which helper safely reads a field from a `@wire(getRecord)` response without throwing on undefined data?',
      options: ['getSafeField()', 'getFieldValue()', 'readRecord()', 'wireValue()'],
      correctIndex: 1,
      explanation:
        '`getFieldValue(record, FIELD_SCHEMA)` safely returns the field value or `undefined` when data is still loading.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/data-ui-api.html',
      ],
    },
  },
  {
    slug: 'lwc-calling-apex-cacheable',
    moduleNumber: 4,
    title: 'Wired vs Imperative Apex Calls in LWC',
    summary:
      'Choose cleanly between `@wire` (`@AuraEnabled(cacheable=true)`) for reactive reads and imperative Promise calls for DML or user-triggered actions.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'LWCs can call server-side Apex methods annotated with `@AuraEnabled` in two ways: **Wired (`@wire`)** for automatic reactive read-only calls (requires `cacheable=true`), or **Imperative** (calling the imported function directly as a JS Promise) for DML mutations and button-click actions.',
    whyNeeded:
      'Calling a DML method via `@wire` fails outright (cacheable methods forbid DML), while using imperative calls for every initial page load forfeits automatic LDS/Storable caching.',
    businessUseCase:
      'An Opportunity review panel loads open line items with `@wire(getLineItems, { oppId: \'$recordId\' })` and submits approval via an imperative `submitForApproval({ oppId: this.recordId })` call on button click.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Annotate Apex read methods with `@AuraEnabled(cacheable=true)`',
        explanation:
          'Never perform DML inside a `cacheable=true` method.',
      },
      {
        stepNumber: 2,
        title: 'Use `@wire` for reactive read-only data',
        explanation:
          'Wire automatically tracks `$param` updates and refreshes from cache.',
      },
      {
        stepNumber: 3,
        title: 'Use imperative `async/await` for DML & user actions',
        explanation:
          'Wrap imperative calls in `try/catch` and call `refreshApex(wiredResult)` after mutations.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Wired Read + Imperative DML with refreshApex',
      source: `import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import getTasks from '@salesforce/apex/TaskController.getOpenTasks';
import closeTask from '@salesforce/apex/TaskController.closeTask';

export default class OpenTasks extends LightningElement {
    @api recordId;
    wiredTasksResult;

    @wire(getTasks, { accountId: '$recordId' })
    wiredTasks(result) {
        this.wiredTasksResult = result;
    }

    async handleClose(event) {
        await closeTask({ taskId: event.target.dataset.id });
        await refreshApex(this.wiredTasksResult);
    }
}`,
    },
    realWorldApplication:
      'A classic bug with `refreshApex` is passing `this.wiredTasksResult.data` instead of the **entire** `this.wiredTasksResult` object—`refreshApex` requires the full provisioned wire object!',
    behindTheScenes:
      'Wired Apex responses are stored in the client-side Lightning cache keyed by method name and serialized parameters.',
    limitsAndSecurity:
      'Always enforce `WITH USER_MODE` / `as user` DML inside `@AuraEnabled` Apex methods and never trust client-supplied role flags.',
    commonMistakes: [
      'Calling a non-cacheable DML Apex method with `@wire`.',
      'Passing `result.data` instead of the whole `result` object to `refreshApex()`.',
      'Omitting `try/catch` error handling around imperative `await` calls.',
    ],
    bestPractices: [
      'Use `@wire` for initial read-only lists/details and imperative calls for DML/actions.',
      'Save the whole wire response object if you plan to call `refreshApex()`.',
      'Display clear loading spinners and error messages in the UI.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Can you perform DML inside an `@AuraEnabled(cacheable=true)` Apex method?',
        answer:
          'No. Cacheable Apex methods are strictly read-only and throw a runtime error if they execute DML. Use a non-cacheable imperative call for DML.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'What must you pass into `refreshApex(...)`?',
        answer:
          'The **entire** provisioned value returned by the wire adapter (containing `{ data, error }`), NOT just `result.data`.',
      },
    ],
    handsOnExercise:
      'Create an Apex controller pair (`@AuraEnabled(cacheable=true) getCases` and `@AuraEnabled closeCase`) and wire both cleanly in an LWC.',
    knowledgeCheck: {
      question: 'Which Apex annotation option is required to call an Apex method using `@wire`?',
      options: ['isTest', 'cacheable=true', 'future', 'readonly=true'],
      correctIndex: 1,
      explanation:
        'Wired Apex methods must be annotated with `@AuraEnabled(cacheable=true)` and cannot perform DML.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/apex-wire-method.html',
      ],
    },
  },
];

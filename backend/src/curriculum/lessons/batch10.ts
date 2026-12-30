import type { FullLessonContent } from '../curriculum.schema';

/**
 * Curriculum Batch 10 — Completes Module 4 (Lightning Web Components: 12 / 12).
 * Total honest authored count after Batch 10: 51 / 120 (42.5%).
 */
export const BATCH_10_LESSONS: ReadonlyArray<FullLessonContent> = [
  {
    slug: 'lwc-datatable-inline-edit',
    moduleNumber: 4,
    title: 'Dynamic Data Tables & Inline Editing',
    summary:
      'Build sortable, selectable, inline-editable `lightning-datatable` UIs using `draftValues`, bulk `updateRecord`, and `refreshApex`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      '`lightning-datatable` is a base SLDS component that renders structured rows with sorting, row selection, actions, and inline editing via `draft-values`. Edits remain local until the user clicks Save, firing `onsave` with changed field diffs.',
    whyNeeded:
      'Sales and ops teams routinely update dozens of Opportunities, Leads, or Line Items at once. Inline editing eliminates clicking into 20 separate Record Pages.',
    businessUseCase:
      'A renewal console lets Account Managers edit `Renewal_Status__c` and `CloseDate` inline across 30 Opportunities, saves them with `Promise.all` over `updateRecord`, and refreshes the wired dataset cleanly.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define typed `columns` with `editable: true`',
        explanation:
          'Map `label`, `fieldName`, `type`, `sortable`, and `editable` per column.',
      },
      {
        stepNumber: 2,
        title: 'Handle `onsave` with `event.detail.draftValues`',
        explanation:
          'Convert each draft row into `{ fields: row }` for `updateRecord` (or send one bulk Apex call for atomic multi-row updates).',
      },
      {
        stepNumber: 3,
        title: 'Clear `draftValues` and call `refreshApex`',
        explanation:
          'Reset `this.draftValues = []` after successful save so the Save/Cancel bar closes cleanly.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Inline Save Handler for lightning-datatable',
      source: `async handleSave(event) {
    const recordInputs = event.detail.draftValues.map((draft) => ({ fields: { ...draft } }));
    try {
        await Promise.all(recordInputs.map((input) => updateRecord(input)));
        this.draftValues = [];
        await refreshApex(this.wiredAccountsResult);
    } catch (error) {
        this.showErrorToast(error);
    }
}`,
    },
    realWorldApplication:
      'For high-volume multi-row edits that must be **atomic** (all-or-nothing), send `draftValues` to a single bulkified Apex method instead of parallel `updateRecord` calls.',
    behindTheScenes:
      'Always set a unique `key-field="Id"` attribute on `<lightning-datatable>` so row selection and inline draft diffs correlate accurately to Salesforce records.',
    limitsAndSecurity:
      'Using `updateRecord` automatically enforces CRUD, FLS, and sharing. If switching to Apex, enforce `as user` DML (`AccessLevel.USER_MODE`).',
    commonMistakes: [
      'Omitting `key-field="Id"` on `<lightning-datatable>`.',
      'Forgetting to clear `this.draftValues = []` after saving.',
      'Sorting dates or numbers alphabetically as strings instead of typed comparators.',
    ],
    bestPractices: [
      'Use `Promise.allSettled` when you want partial-success toast feedback across inline edits.',
      'Clear `draftValues` only after saves succeed so users do not lose edits on error.',
      'Support keyboard sorting and clear empty-state messaging.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Where do edited row values live inside a `lightning-datatable` `onsave` handler?',
        answer:
          'In `event.detail.draftValues`, which contains an array of objects with `Id` (`key-field`) plus only the modified fields for each row.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'When should inline editing call a bulk Apex method instead of `Promise.all(updateRecord)`?',
        answer:
          'When all edited rows must commit atomically inside one database transaction, or when editing dozens of rows where individual REST calls add latency.',
      },
    ],
    handsOnExercise:
      'Add client-side column sorting (`onsort`) and inline editing (`onsave`) to a 3-column `Account` `lightning-datatable`.',
    knowledgeCheck: {
      question: 'Which attribute on `<lightning-datatable>` uniquely identifies each row for edits and selection?',
      options: ['row-id', 'key-field', 'primary-key', 'record-key'],
      correctIndex: 1,
      explanation:
        '`key-field="Id"` maps each row to its unique identifier for selection and `draftValues`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/component-library/bundle/lightning-datatable/documentation',
      ],
    },
  },
  {
    slug: 'lwc-reusable-components-slots',
    moduleNumber: 4,
    title: 'Composable Components, Slots & Mixins',
    summary:
      'Design reusable, maintainable LWC libraries using unnamed/named `<slot>` composition, shared JS service modules, and `NavigationMixin`.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Rather than building monolithic 800-line LWCs, compose small focused components using `<slot>` placeholders (default and named), share pure helper logic in JS service modules (`utils.js`), and extend behavior cleanly with mixins like `NavigationMixin(LightningElement)`.',
    whyNeeded:
      'Duplicate toast helpers, modal shells, and page-navigation code across 20 components multiply bugs and slow down every UI update.',
    businessUseCase:
      'A design system team builds one `modalShell` LWC with named slots (`title`, default body, `footer`) reused across Opportunity approvals, Case escalations, and Account onboarding.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Define named and default `<slot>` regions',
        explanation:
          'Parents inject custom markup via `<span slot="title">...</span>` while keeping modal focus/ESC behavior centralized.',
      },
      {
        stepNumber: 2,
        title: 'Extract pure logic into service modules',
        explanation:
          'Create an LWC folder with only `errorUtils.js` + `.js-meta.xml` (no HTML template!) to share reusable formatting and error-parsing helpers.',
      },
      {
        stepNumber: 3,
        title: 'Apply mixins cleanly on the class declaration',
        explanation:
          'Example: `export default class CaseCard extends NavigationMixin(LightningElement) {}`.',
      },
    ],
    codeExample: {
      language: 'html',
      title: 'Reusable Modal Shell with Named Slots',
      source: `<template>
    <section role="dialog" aria-modal="true" class="slds-modal slds-fade-in-open">
        <div class="slds-modal__container">
            <header class="slds-modal__header">
                <slot name="title"></slot>
            </header>
            <div class="slds-modal__content slds-p-around_medium">
                <slot></slot>
            </div>
            <footer class="slds-modal__footer">
                <slot name="footer"></slot>
            </footer>
        </div>
    </section>
</template>`,
    },
    realWorldApplication:
      'Remember `role="dialog"`, `aria-modal="true"`, and `Escape` key closing inside every reusable modal component for full accessibility compliance.',
    behindTheScenes:
      'Slotted DOM content actually lives in the **parent’s** Shadow DOM tree and projects visually into the child’s `<slot>`—meaning parent CSS rules still style slotted elements.',
    limitsAndSecurity:
      'Keep shared JS modules pure and stateless unless intentionally managing scoped session state.',
    commonMistakes: [
      'Copying identical `reduceErrors` helper code into 15 separate LWCs instead of one shared JS module.',
      'Forgetting accessible `role="dialog"` and `Escape` handling on custom modals.',
    ],
    bestPractices: [
      'Prefer composition (`<slot>`) over deep class inheritance.',
      'Use `lightning/modal` (`LightningModal`) for modern native SLDS modals.',
      'Centralize error normalization and toast helpers in a shared service LWC.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'How do you share reusable JavaScript utility functions across multiple LWCs?',
        answer:
          'Create a service LWC containing only a `.js` file (exporting functions) and `.js-meta.xml`, then import it using `import { helper } from \'c/myUtils\'`.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'Whose CSS styles apply to elements passed into a child component’s `<slot>`?',
        answer:
          'The **parent** component’s CSS styles apply, because slotted elements remain part of the parent’s Shadow DOM tree.',
      },
    ],
    handsOnExercise:
      'Create a reusable `sectionCard` LWC with a named `actions` slot and default body slot, plus a shared `formatUtils.js` service module.',
    knowledgeCheck: {
      question: 'How do you pass markup into a named slot `<slot name="footer"></slot>` from a parent LWC?',
      options: [
        '<div target="footer">...</div>',
        '<div slot="footer">...</div>',
        '<div name="footer">...</div>',
        '<div ref="footer">...</div>',
      ],
      correctIndex: 1,
      explanation:
        'Standard Web Components use the `slot="<name>"` attribute on child elements to project them into a named `<slot>`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/create-components-slots.html',
      ],
    },
  },
  {
    slug: 'lwc-error-handling-toasts',
    moduleNumber: 4,
    title: 'Error Handling, Loading States & Toasts',
    summary:
      'Surface Apex, LDS, and network failures gracefully using error reduction utilities, `lightning-spinner`, and `ShowToastEvent`.',
    level: 'INTERMEDIATE',
    estimatedMinutes: 15,
    isPublicSample: false,
    conceptDefinition:
      'Good LWC UX explicitly models **loading**, **empty**, **error**, and **success** states. Combine a reusable error parser (`reduceErrors`), inline error panels or `ShowToastEvent` notifications, and `lightning-spinner` indicators during async requests.',
    whyNeeded:
      'Salesforce error objects arrive in multiple shapes (UI API arrays, Apex `body.message`, pageErrors, JS `Error.message`). Raw `JSON.stringify(error)` or silent `catch` blocks leave users stranded.',
    businessUseCase:
      'When an Opportunity fails a Validation Rule during save, `reduceErrors` extracts the exact human-readable validation message and displays it inside an error toast.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Normalize errors with a shared helper',
        explanation:
          'Extract string messages cleanly from LDS `body`, Apex `body.message`, and standard JS `Error` objects.',
      },
      {
        stepNumber: 2,
        title: 'Show loading feedback & disable duplicate clicks',
        explanation:
          'Set `this.isLoading = true` in `try` and always reset `this.isLoading = false` inside `finally`.',
      },
      {
        stepNumber: 3,
        title: 'Dispatch `ShowToastEvent` with clear variant',
        explanation:
          'Use `variant: \'success\'`, `\'error\'`, `\'warning\'`, or `\'info\'` (with `mode: \'sticky\'` for critical errors).',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Dispatching a Toast Notification Safely',
      source: `import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export function showToast(component, title, message, variant = 'info') {
    component.dispatchEvent(
        new ShowToastEvent({
            title,
            message,
            variant,
            mode: variant === 'error' ? 'sticky' : 'dismissable'
        })
    );
}`,
    },
    realWorldApplication:
      'Note that `ShowToastEvent` works in Lightning Experience and Salesforce Mobile, not inside standalone Experience Cloud/LWR sites unless a toast container is provided.',
    behindTheScenes:
      'Always clear `isLoading` inside a `finally` block so a rejected Promise never leaves a button permanently stuck disabled with a spinning loader.',
    limitsAndSecurity:
      'Never display raw backend stack traces or sensitive field names in user-facing error toasts.',
    commonMistakes: [
      'Swallowing errors with empty `catch (e) {}` blocks.',
      'Forgetting to reset `this.isLoading = false` inside `finally`.',
      'Assuming `error.message` always exists on Salesforce UI API / Apex errors (often it is `error.body.message`!).',
    ],
    bestPractices: [
      'Share one `reduceErrors` helper across all LWCs in your repo.',
      'Render meaningful empty states instead of blank white cards.',
      'Disable submit buttons while an async save is in flight to prevent double-submission.',
    ],
    interviewQuestions: [
      {
        difficulty: 'BASIC',
        question: 'Why should you reset `this.isLoading = false` inside a `finally` block?',
        answer:
          'So the loading spinner always stops and buttons re-enable whether the async call succeeds or throws an error.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Where is the message typically located on a Salesforce Apex error caught in LWC?',
        answer:
          'Usually inside `error.body.message` (or an array inside `error.body`), rather than top-level `error.message`.',
      },
    ],
    handsOnExercise:
      'Write a `reduceErrors(errors)` helper handling strings, `body.message`, arrays of `{ message }`, and standard `Error` objects.',
    knowledgeCheck: {
      question: 'Which event displays a standard toast banner in Lightning Experience?',
      options: ['ToastMessageEvent', 'ShowToastEvent', 'LightningAlertEvent', 'NotifyEvent'],
      correctIndex: 1,
      explanation:
        'Import `ShowToastEvent` from `lightning/platformShowToastEvent` and dispatch it from your component.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/use-toast.html',
      ],
    },
  },
  {
    slug: 'lwc-jest-testing',
    moduleNumber: 4,
    title: 'Unit Testing LWCs with Jest',
    summary:
      'Write fast local unit tests for Lightning Web Components using `sfdx-lwc-jest`, mocking Apex and wire adapters cleanly.',
    level: 'ADVANCED',
    estimatedMinutes: 25,
    isPublicSample: false,
    conceptDefinition:
      'Salesforce tests LWCs locally in Node.js (jsdom) using **Jest** (`@salesforce/sfdx-lwc-jest`). Tests create components with `createElement`, mock Apex/LDS modules, trigger DOM events, flush microtasks, and assert rendered Shadow DOM output.',
    whyNeeded:
      'Deploying broken JavaScript templates or event handlers to a Sandbox just to discover a typo wastes huge time. Jest catches UI regressions locally in milliseconds inside CI.',
    businessUseCase:
      'A CI pipeline runs `npm test` on every pull request, verifying that `accountHealthCard` renders loading, success, and error states for both happy and failing mocked Apex responses.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Reset DOM in `afterEach()`',
        explanation:
          'jsdom is shared across tests in a file—always remove children of `document.body` and call `jest.clearAllMocks()`.',
      },
      {
        stepNumber: 2,
        title: 'Emit mock wire data cleanly',
        explanation:
          'Use `getRecord.emit(mockData)` or `getRecord.error()` to test both data and error states.',
      },
      {
        stepNumber: 3,
        title: 'Flush microtasks before asserting',
        explanation:
          'Await `Promise.resolve()` after triggering clicks or wire emissions so LWC finishes re-rendering.',
      },
    ],
    codeExample: {
      language: 'javascript',
      title: 'Minimal Jest Test for an LWC',
      source: `import { createElement } from 'lwc';
import AccountBanner from 'c/accountBanner';

describe('c-account-banner', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the provided greeting', () => {
        const el = createElement('c-account-banner', { is: AccountBanner });
        el.greeting = 'Welcome';
        document.body.appendChild(el);
        const text = el.shadowRoot.querySelector('p').textContent;
        expect(text).toBe('Welcome');
    });
});`,
    },
    realWorldApplication:
      'Remember that LWC Jest tests run **locally** in CI—they do not count toward Salesforce’s 75% Apex code coverage requirement, which applies strictly to Apex classes and triggers.',
    behindTheScenes:
      'Because Jest runs against a mocked jsdom browser environment rather than a real Salesforce org, all `@salesforce/*` and Apex imports must be mocked cleanly.',
    limitsAndSecurity:
      'Test error paths and empty states explicitly—not just happy-path rendering.',
    commonMistakes: [
      'Forgetting to clear `document.body` in `afterEach()` causing state leaks between tests.',
      'Asserting DOM updates synchronously before awaiting `Promise.resolve()`.',
      'Confusing Jest LWC tests with Apex coverage requirements.',
    ],
    bestPractices: [
      'Name test files `componentName.test.js` inside `__tests__/`.',
      'Emit both valid data and error payloads on mocked wire adapters.',
      'Include Jest tests in your GitHub Actions / CI quality gate.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why must you clear `document.body` in `afterEach()` inside an LWC Jest test?',
        answer:
          'jsdom persists across tests inside the same file, so leftover component instances can pollute queries and assertions in subsequent tests.',
      },
      {
        difficulty: 'INTERMEDIATE',
        question: 'Do LWC Jest tests count toward Salesforce’s 75% Apex production coverage requirement?',
        answer:
          'No. Jest tests verify LWC JavaScript behavior locally/in CI, while the 75% requirement applies strictly to server-side Apex classes and triggers.',
      },
    ],
    handsOnExercise:
      'Write a Jest test verifying a child LWC dispatches a `filterchange` `CustomEvent` with the expected `detail` payload when a button is clicked.',
    knowledgeCheck: {
      question: 'Which property accesses a component’s rendered Shadow DOM inside an LWC Jest test?',
      options: ['element.innerHTML', 'element.shadowRoot', 'document.shadow', 'element.template'],
      correctIndex: 1,
      explanation:
        'Inside Jest tests, query the component’s encapsulated template via `element.shadowRoot.querySelector(...)`.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/unit-testing-using-jest.html',
      ],
    },
  },
  {
    slug: 'lwc-performance-accessibility',
    moduleNumber: 4,
    title: 'LWC Performance & Accessibility Standards',
    summary:
      'Ship fast, accessible Lightning Web Components with pagination, lazy rendering, semantic HTML, ARIA labels, and keyboard navigation.',
    level: 'ADVANCED',
    estimatedMinutes: 20,
    isPublicSample: false,
    conceptDefinition:
      'Production-ready LWCs combine **performance discipline** (lazy loading, minimal Apex round-trips, pagination, clean `key` props in `for:each`) with **WCAG accessibility** (semantic buttons/headings, ARIA labels, keyboard focus management, contrast, and `prefers-reduced-motion`).',
    whyNeeded:
      'Rendering 5,000 DOM rows at once freezes low-powered laptops, while inaccessible icon-only buttons block keyboard and screen-reader users.',
    businessUseCase:
      'A service console table replaces an unpaginated 3,000-row list with server-side pagination (25 rows/page) and adds `alternative-text` on every `lightning-button-icon`, cutting load time by 70%.',
    executionSteps: [
      {
        stepNumber: 1,
        title: 'Paginate and lazy-load heavy sections',
        explanation:
          'Fetch only visible rows and defer rendering hidden tabs/modals with `if:true` / `lwc:if`.',
      },
      {
        stepNumber: 2,
        title: 'Always provide stable `key` values in loops',
        explanation:
          'Use unique record IDs (`key={item.Id}`) inside `for:each` so LWC diffs DOM updates minimally.',
      },
      {
        stepNumber: 3,
        title: 'Verify keyboard & screen-reader support',
        explanation:
          'Use native `<button>`/`<a>`, `alternative-text` on icon buttons, `aria-live` for dynamic updates, and visible focus rings.',
      },
    ],
    codeExample: {
      language: 'html',
      title: 'Accessible Icon Button & Keyed List',
      source: `<template>
    <ul class="slds-has-dividers_bottom-space">
        <template for:each={items} for:item="item">
            <li key={item.Id} class="slds-item slds-grid slds-grid_align-spread">
                <span>{item.Name}</span>
                <lightning-button-icon
                    icon-name="utility:delete"
                    alternative-text="Delete record"
                    onclick={handleDelete}
                    data-id={item.Id}>
                </lightning-button-icon>
            </li>
        </template>
    </ul>
</template>`,
    },
    realWorldApplication:
      'Always test keyboard-only navigation (`Tab`, `Enter`, `Space`, `Escape`) on custom LWC dialogs, menus, and tables before releasing to enterprise customers.',
    behindTheScenes:
      'Use `lwc:if` / `lwc:elseif` / `lwc:else` (modern LWC directive) so unused branches are never instantiated into the DOM at all.',
    limitsAndSecurity:
      'Also follow Lightning Web Security (LWS) guidelines: avoid unsafe DOM injection and verify third-party JS libraries stay CSP-compliant.',
    commonMistakes: [
      'Using array index as `key` or omitting `key` in `for:each`.',
      'Attaching `onclick` to a plain `<div>` instead of a semantic `<button>`.',
      'Omitting `alternative-text` on icon-only buttons.',
    ],
    bestPractices: [
      'Paginate lists server-side rather than loading thousands of records into the browser.',
      'Use modern `lwc:if` directives for conditional rendering.',
      'Run automated accessibility checks (`axe` / Salesforce Accessibility guidelines) in review.',
    ],
    interviewQuestions: [
      {
        difficulty: 'INTERMEDIATE',
        question: 'Why does LWC require a unique `key` attribute inside `for:each` loops?',
        answer:
          'LWC uses the `key` to track each DOM node across re-renders, updating or reordering only changed elements instead of rebuilding the entire list.',
      },
      {
        difficulty: 'ADVANCED',
        question: 'How do you make an icon-only `lightning-button-icon` accessible to screen readers?',
        answer:
          'Always provide a clear, action-specific `alternative-text` attribute describing what clicking the button does.',
      },
    ],
    handsOnExercise:
      'Audit an existing LWC snippet replacing clickable `<div>` elements with `<button>`, adding `alternative-text`, and migrating legacy `if:true` to `lwc:if`.',
    knowledgeCheck: {
      question: 'Which directive is the modern LWC standard for conditional template rendering?',
      options: ['ng-if', 'v-if', 'lwc:if', 'sfdx:if'],
      correctIndex: 2,
      explanation:
        'Modern LWC templates use `lwc:if`, `lwc:elseif`, and `lwc:else` for conditional rendering.',
    },
    reviewMeta: {
      status: 'REVIEWED',
      officialReferences: [
        'https://developer.salesforce.com/docs/platform/lwc/guide/create-accessibility.html',
      ],
    },
  },
];

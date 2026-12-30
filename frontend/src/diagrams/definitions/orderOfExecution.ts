import type { DiagramDefinition } from '../schema';

export const orderOfExecutionDiagram: DiagramDefinition = {
  schemaVersion: '1.0',
  id: 'apex-order-of-execution',
  title: 'Salesforce Order of Execution (Teaching Model)',
  subtitle:
    'Simplified DML save lifecycle showing before-save Flows, Apex triggers, validation, commit boundary, and post-commit async work.',
  category: 'Apex & Automation',
  isTeachingModel: true,
  simplificationNote:
    'Simplified teaching model. Official Salesforce Order of Execution includes additional steps (e.g., assignment/auto-response/escalation rules, Process Builder, workflow field-update re-save firing before/after triggers once more, roll-up summary updates, and criteria-based sharing).',
  nodes: [
    {
      id: 'load',
      label: '1. Load & System Validation',
      subtitle: 'Original record + new values',
      category: 'client',
      position: { x: 0, y: 80 },
      beginnerDescription:
        'Salesforce loads the original record (or prepares a new one) and runs standard system checks like required fields and format validation.',
      advancedDescription:
        'Standard UI enforces page-layout rules; API/Apex calls enforce required fields, max lengths, and valid formats before executing automation.',
    },
    {
      id: 'before-flow',
      label: '2. Before-Save Flow',
      subtitle: 'Fast Field Updates',
      category: 'automation',
      position: { x: 250, y: 80 },
      beginnerDescription:
        'Before-save record-triggered Flows update fields on the same record quickly before it is written to the database.',
      advancedDescription:
        'Fast Field Updates run before `before` Apex triggers. No additional DML is needed to mutate `$Record` fields.',
    },
    {
      id: 'before-trigger',
      label: '3. Before Trigger',
      subtitle: 'before insert / update',
      category: 'apex',
      position: { x: 500, y: 80 },
      beginnerDescription:
        'Apex before triggers run so you can validate or default fields on the incoming records before they are saved.',
      advancedDescription:
        'Executes in bulk (up to 200 records per chunk). Mutating `Trigger.new` persists changes without extra DML statements.',
      limitsNote: 'Shares the synchronous transaction limits (100 SOQL / 150 DML).',
    },
    {
      id: 'validation',
      label: '4. Validation & Duplicate Rules',
      subtitle: 'Re-validation + custom rules',
      category: 'validation',
      position: { x: 750, y: 80 },
      beginnerDescription:
        'Salesforce re-checks system rules, runs your custom Validation Rules, and checks Duplicate Rules.',
      advancedDescription:
        'Runs system validation again (excluding layout-specific rules for UI saves), custom validation rules, and duplicate rules before saving.',
    },
    {
      id: 'rollback',
      label: 'Rollback / Error',
      subtitle: 'No commit occurs',
      category: 'error',
      position: { x: 750, y: 260 },
      beginnerDescription:
        'If a validation rule, trigger `addError()`, or unhandled exception fires, Salesforce stops and rolls back the save.',
      advancedDescription:
        'Database changes in this transaction are rolled back and any enqueued async jobs (future/Queueable) are discarded.',
    },
    {
      id: 'temp-save',
      label: '5. Save (Uncommitted)',
      subtitle: 'ID assigned, not committed',
      category: 'database',
      position: { x: 1000, y: 80 },
      beginnerDescription:
        'The record is saved temporarily and receives an ID, but it is not permanently committed yet.',
      advancedDescription:
        'Record IDs are available to `after` triggers, but the transaction can still roll back if an error occurs later.',
    },
    {
      id: 'after-trigger',
      label: '6. After Trigger',
      subtitle: 'after insert / update',
      category: 'apex',
      position: { x: 1000, y: 260 },
      beginnerDescription:
        'Apex after triggers use the newly assigned record IDs to create or update related records.',
      advancedDescription:
        '`Trigger.new` is read-only in after triggers. Common place for creating child records or enqueueing Queueable jobs.',
      limitsNote: 'Up to 50 `System.enqueueJob` calls per synchronous transaction.',
    },
    {
      id: 'after-flow',
      label: '7. After-Save Flow & Rules',
      subtitle: 'Actions & related records',
      category: 'automation',
      position: { x: 500, y: 260 },
      beginnerDescription:
        'After-save record-triggered Flows, workflow rules, escalation, and roll-up summaries run here.',
      advancedDescription:
        'Workflow field updates trigger one additional re-save (`before`/`after` triggers fire one more time). Roll-ups update parent records.',
    },
    {
      id: 'commit',
      label: '8. Commit Boundary',
      subtitle: 'Permanent DB write',
      category: 'boundary',
      position: { x: 250, y: 260 },
      beginnerDescription:
        'All changes from the transaction are permanently committed to the Salesforce database.',
      advancedDescription:
        'Marks the end of synchronous DML atomicity. Rollbacks are no longer possible for committed records.',
    },
    {
      id: 'post-commit',
      label: '9. Post-Commit Async',
      subtitle: 'Emails, Queueable, @future, Batch',
      category: 'async',
      position: { x: 0, y: 260 },
      beginnerDescription:
        'After the commit succeeds, Salesforce sends emails and starts queued asynchronous jobs in separate transactions.',
      advancedDescription:
        'Async paths (Queueable, `@future`, Batch, Flow async paths) execute later with fresh asynchronous governor limits.',
    },
  ],
  edges: [
    { id: 'e-load-bf', source: 'load', target: 'before-flow', label: 'records', kind: 'data' },
    { id: 'e-bf-bt', source: 'before-flow', target: 'before-trigger', label: 'mutated fields', kind: 'data' },
    { id: 'e-bt-val', source: 'before-trigger', target: 'validation', label: 'Trigger.new', kind: 'data' },
    { id: 'e-val-err', source: 'validation', target: 'rollback', label: 'error / rule fail', kind: 'error' },
    { id: 'e-val-save', source: 'validation', target: 'temp-save', label: 'valid', kind: 'normal' },
    { id: 'e-save-at', source: 'temp-save', target: 'after-trigger', label: 'record IDs', kind: 'data' },
    { id: 'e-at-af', source: 'after-trigger', target: 'after-flow', label: 'related DML', kind: 'normal' },
    { id: 'e-af-commit', source: 'after-flow', target: 'commit', label: 'no errors', kind: 'normal' },
    { id: 'e-commit-async', source: 'commit', target: 'post-commit', label: 'after commit', kind: 'async' },
  ],
  steps: [
    {
      id: 's1',
      order: 1,
      title: 'Load record & initial system validation',
      activeNodeIds: ['load'],
      activeEdgeIds: [],
      dataLabel: 'Incoming DML request (up to 200 records/chunk)',
      transactionPhase: 'Pre-commit (Synchronous)',
      beginnerExplanation:
        'A user or API submits a save. Salesforce loads the original record and checks required fields and formats.',
      advancedExplanation:
        'System validation runs on field types, lengths, and required fields before any declarative Flow or Apex executes.',
    },
    {
      id: 's2',
      order: 2,
      title: 'Before-Save Record-Triggered Flows',
      activeNodeIds: ['before-flow'],
      activeEdgeIds: ['e-load-bf'],
      dataLabel: 'Fast Field Updates on $Record',
      transactionPhase: 'Pre-commit (Synchronous)',
      beginnerExplanation:
        'Fast field updates run automatically without writing Apex code.',
      advancedExplanation:
        'Before-save Flows run ahead of `before` Apex triggers and mutate the in-memory record with no extra DML statement.',
    },
    {
      id: 's3',
      order: 3,
      title: 'Before Apex Triggers',
      activeNodeIds: ['before-trigger'],
      activeEdgeIds: ['e-bf-bt'],
      dataLabel: 'Trigger.new / Trigger.oldMap',
      transactionPhase: 'Pre-commit (Synchronous)',
      beginnerExplanation:
        'Before triggers calculate defaults or validate complex rules using Apex.',
      advancedExplanation:
        'Keep logic bulkified in a handler class. Avoid SOQL/DML inside loops to stay within synchronous governor limits.',
    },
    {
      id: 's4',
      order: 4,
      title: 'Custom Validation & Duplicate Rules',
      activeNodeIds: ['validation'],
      activeEdgeIds: ['e-bt-val'],
      dataLabel: 'Rule evaluation',
      transactionPhase: 'Pre-commit (Synchronous)',
      beginnerExplanation:
        'Salesforce checks your custom validation rules and duplicate rules before writing to the database.',
      advancedExplanation:
        'If any custom validation rule fails here, the transaction rolls back immediately without calling `after` triggers.',
    },
    {
      id: 's5',
      order: 5,
      title: 'Failure Path: Rollback on Validation Error',
      activeNodeIds: ['validation', 'rollback'],
      activeEdgeIds: ['e-val-err'],
      errorNodeIds: ['rollback'],
      dataLabel: 'Error returned to caller',
      transactionPhase: 'Rollback',
      beginnerExplanation:
        'When a rule fails or code adds an error, no record is saved and any temporary work is undone.',
      advancedExplanation:
        'Full transaction atomicity guarantees partial writes are rolled back and any enqueued async jobs are discarded.',
    },
    {
      id: 's6',
      order: 6,
      title: 'Uncommitted Save & Record ID Assignment',
      activeNodeIds: ['temp-save'],
      activeEdgeIds: ['e-val-save'],
      dataLabel: 'Assigned sObject Ids (uncommitted)',
      transactionPhase: 'Pre-commit (Synchronous)',
      beginnerExplanation:
        'The record gets its Salesforce ID so related records can reference it, but the commit has not happened yet.',
      advancedExplanation:
        'DML is flushed to the DB transaction log without committing; an exception in `after` triggers still rolls everything back.',
    },
    {
      id: 's7',
      order: 7,
      title: 'After Apex Triggers',
      activeNodeIds: ['after-trigger'],
      activeEdgeIds: ['e-save-at'],
      dataLabel: 'Trigger.new (read-only) with Ids',
      transactionPhase: 'Post-save, Pre-commit (Synchronous)',
      beginnerExplanation:
        'After triggers create related records (like Tasks or child items) or queue background work.',
      advancedExplanation:
        'Use `after` triggers for cross-object updates, platform events, or `System.enqueueJob`. Do not attempt to mutate `Trigger.new` directly.',
    },
    {
      id: 's8',
      order: 8,
      title: 'After-Save Flows, Rules & Roll-Ups',
      activeNodeIds: ['after-flow'],
      activeEdgeIds: ['e-at-af'],
      dataLabel: 'Related record updates & roll-ups',
      transactionPhase: 'Post-save, Pre-commit (Synchronous)',
      beginnerExplanation:
        'After-save Flows, assignment/workflow/escalation rules, and roll-up summaries complete their updates.',
      advancedExplanation:
        'Workflow field updates trigger one re-save cycle. Parent roll-up summaries recalculate and invoke parent validation/triggers if changed.',
    },
    {
      id: 's9',
      order: 9,
      title: 'Database Commit Boundary',
      activeNodeIds: ['commit'],
      activeEdgeIds: ['e-af-commit'],
      dataLabel: 'Committed state',
      transactionPhase: 'Commit Boundary',
      beginnerExplanation:
        'Everything is now permanently saved in the database.',
      advancedExplanation:
        'Marks the end of synchronous transaction atomicity. Failures after this point cannot roll back committed records.',
    },
    {
      id: 's10',
      order: 10,
      title: 'Post-Commit Asynchronous Execution',
      activeNodeIds: ['post-commit'],
      activeEdgeIds: ['e-commit-async'],
      dataLabel: 'AsyncApexJob queued',
      transactionPhase: 'Post-commit (Separate Transactions)',
      beginnerExplanation:
        'Emails go out and background jobs (Queueable, @future, Batch) start in their own fresh transactions.',
      advancedExplanation:
        'Each async job runs independently after commit with asynchronous governor limits (e.g., higher SOQL/CPU limits than sync).',
    },
  ],
  references: [
    {
      label: 'Salesforce Apex Developer Guide — Triggers and Order of Execution',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_triggers_execution.htm',
    },
  ],
};

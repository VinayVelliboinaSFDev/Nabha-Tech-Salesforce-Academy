import type { DiagramDefinition } from '../schema';

export const batchApexDiagram: DiagramDefinition = {
  schemaVersion: '1.0',
  id: 'batch-apex-lifecycle',
  title: 'Batch Apex Lifecycle (Database.Batchable)',
  subtitle:
    'Visualizes how large data sets are split across isolated execute() transactions with fresh governor limits per chunk.',
  category: 'Async Apex',
  isTeachingModel: true,
  simplificationNote:
    'Teaching model showing three representative chunks. Actual batch size defaults to 200 records (max 2,000), and chunks execute asynchronously.',
  nodes: [
    {
      id: 'submit',
      label: 'Database.executeBatch()',
      subtitle: 'Returns AsyncApexJob Id',
      category: 'client',
      position: { x: 0, y: 150 },
      beginnerDescription:
        'A caller starts the batch job and passes the class instance plus an optional batch size (default 200).',
      advancedDescription:
        'Submits the job to the Flex Queue / async queue and returns an `Id` pointing to `AsyncApexJob`.',
    },
    {
      id: 'start',
      label: 'start(bc)',
      subtitle: 'Runs once · QueryLocator / Iterable',
      category: 'database',
      position: { x: 260, y: 150 },
      beginnerDescription:
        'Gathers all records to process (for example, all inactive Accounts) and hands them off in chunks.',
      advancedDescription:
        'Runs once in its own transaction. Returning `Database.QueryLocator` bypasses the normal 50,000-row SOQL limit (up to 50 million rows).',
    },
    {
      id: 'exec-1',
      label: 'execute(bc, chunk 1)',
      subtitle: 'Isolated Transaction #1',
      category: 'async',
      position: { x: 540, y: 40 },
      beginnerDescription:
        'Processes the first chunk of records with its own fresh governor limits.',
      advancedDescription:
        'Each `execute()` call runs in a separate transaction with reset SOQL, DML, and CPU limits (default 200 records/chunk).',
      limitsNote: 'Governor limits reset independently for every chunk.',
    },
    {
      id: 'exec-2',
      label: 'execute(bc, chunk 2)',
      subtitle: 'Isolated Transaction #2',
      category: 'async',
      position: { x: 540, y: 160 },
      beginnerDescription:
        'Processes the second chunk independently. Even if chunk 1 hits an issue, chunk 2 can still run.',
      advancedDescription:
        'Use `Database.Stateful` only when you truly need instance variables preserved across chunks; note serialization cost.',
    },
    {
      id: 'exec-err',
      label: 'Chunk Error / Partial Failure',
      subtitle: 'Isolated rollback',
      category: 'error',
      position: { x: 540, y: 290 },
      beginnerDescription:
        'If a chunk fails with an unhandled exception, only that chunk rolls back — not the entire batch job.',
      advancedDescription:
        'Use `Database.update(scope, false)` for partial-success handling and log failures to a custom error object.',
    },
    {
      id: 'finish',
      label: 'finish(bc)',
      subtitle: 'Runs once after all chunks',
      category: 'boundary',
      position: { x: 840, y: 150 },
      beginnerDescription:
        'Runs after every chunk finishes — ideal for sending summary emails or chaining another batch job.',
      advancedDescription:
        'Runs once in a separate transaction. You can chain another batch via `Database.executeBatch` or `System.scheduleBatch` here.',
    },
  ],
  edges: [
    { id: 'b-sub-start', source: 'submit', target: 'start', label: 'schedule job', kind: 'async' },
    { id: 'b-start-e1', source: 'start', target: 'exec-1', label: 'chunk 1 (200)', kind: 'data' },
    { id: 'b-start-e2', source: 'start', target: 'exec-2', label: 'chunk 2 (200)', kind: 'data' },
    { id: 'b-e2-err', source: 'exec-2', target: 'exec-err', label: 'unhandled error', kind: 'error' },
    { id: 'b-e1-fin', source: 'exec-1', target: 'finish', label: 'done', kind: 'normal' },
    { id: 'b-e2-fin', source: 'exec-2', target: 'finish', label: 'done', kind: 'normal' },
    { id: 'b-err-fin', source: 'exec-err', target: 'finish', label: 'job continues', kind: 'error' },
  ],
  steps: [
    {
      id: 'bs1',
      order: 1,
      title: 'Enqueue Batch Job',
      activeNodeIds: ['submit'],
      activeEdgeIds: [],
      dataLabel: 'Database.executeBatch(new CleanupBatch(), 200)',
      transactionPhase: 'Caller Transaction',
      beginnerExplanation:
        'You kick off the batch job from a trigger, controller, scheduled job, or anonymous Apex.',
      advancedExplanation:
        'Returns an `AsyncApexJob` ID immediately. The job executes asynchronously once resources are available.',
    },
    {
      id: 'bs2',
      order: 2,
      title: 'start() Collects Records',
      activeNodeIds: ['start'],
      activeEdgeIds: ['b-sub-start'],
      dataLabel: 'Database.QueryLocator / Iterable',
      transactionPhase: 'Async Transaction (start)',
      beginnerExplanation:
        'Salesforce runs `start()` once to figure out which records need to be processed.',
      advancedExplanation:
        'QueryLocator supports up to 50 million records. `start()` does not execute business processing on every row itself.',
    },
    {
      id: 'bs3',
      order: 3,
      title: 'execute() Chunk #1 (Fresh Limits)',
      activeNodeIds: ['exec-1'],
      activeEdgeIds: ['b-start-e1'],
      dataLabel: 'List<sObject> scope (up to 200)',
      transactionPhase: 'Async Transaction (Chunk 1)',
      beginnerExplanation:
        'The first chunk runs inside its own transaction with a fresh set of governor limits.',
      advancedExplanation:
        'Because limits reset per chunk, large jobs avoid hitting a single transaction’s SOQL/DML/CPU ceiling.',
    },
    {
      id: 'bs4',
      order: 4,
      title: 'execute() Chunk #2 (Fresh Limits)',
      activeNodeIds: ['exec-2'],
      activeEdgeIds: ['b-start-e2'],
      dataLabel: 'List<sObject> scope (next 200)',
      transactionPhase: 'Async Transaction (Chunk 2)',
      beginnerExplanation:
        'Chunk 2 processes the next batch of records independently.',
      advancedExplanation:
        'Unless the class implements `Database.Stateful`, in-memory state resets between `execute()` calls.',
    },
    {
      id: 'bs5',
      order: 5,
      title: 'Error Isolation in a Single Chunk',
      activeNodeIds: ['exec-2', 'exec-err'],
      activeEdgeIds: ['b-e2-err'],
      errorNodeIds: ['exec-err'],
      dataLabel: 'Chunk rollback only',
      transactionPhase: 'Chunk Rollback',
      beginnerExplanation:
        'If something goes wrong inside one chunk, only that chunk is rolled back instead of losing the whole job.',
      advancedExplanation:
        'Prefer `Database.update(scope, false)` and persistent error logging to avoid silently dropping failed records.',
    },
    {
      id: 'bs6',
      order: 6,
      title: 'finish() Post-Processing & Chaining',
      activeNodeIds: ['finish'],
      activeEdgeIds: ['b-e1-fin', 'b-e2-fin', 'b-err-fin'],
      dataLabel: 'Job summary / chain next batch',
      transactionPhase: 'Async Transaction (finish)',
      beginnerExplanation:
        'After every chunk completes, `finish()` sends notifications or kicks off the next step.',
      advancedExplanation:
        'Safe place to chain a dependent batch job via `Database.executeBatch` so it runs strictly after the current job finishes.',
    },
  ],
  references: [
    {
      label: 'Salesforce Apex Developer Guide — Using Batch Apex',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm',
    },
  ],
};

import type { DiagramDefinition } from '../schema';

export const queueableApexDiagram: DiagramDefinition = {
  schemaVersion: '1.0',
  id: 'queueable-apex-chaining',
  title: 'Queueable Apex & Job Chaining',
  subtitle:
    'Demonstrates enqueueing non-primitive state, chaining with stack depth limits, and failure recovery via Finalizers.',
  category: 'Async Apex',
  isTeachingModel: true,
  simplificationNote:
    'Teaching model illustrating a 2-step chain plus rollback and Finalizer recovery. Default maximum stack depth for chained Queueable jobs is 5 (customizable via AsyncOptions).',
  nodes: [
    {
      id: 'sync-caller',
      label: 'Sync Transaction',
      subtitle: 'Trigger / Controller / Flow',
      category: 'client',
      position: { x: 0, y: 120 },
      beginnerDescription:
        'Starts a Queueable job using `System.enqueueJob(new MyJob(data))`.',
      advancedDescription:
        'Up to 50 `System.enqueueJob` calls per synchronous transaction. Returns the `AsyncApexJob` ID.',
      limitsNote: 'If this transaction rolls back, queued jobs are discarded.',
    },
    {
      id: 'sync-rollback',
      label: 'Caller Rollback',
      subtitle: 'Queued job discarded',
      category: 'error',
      position: { x: 0, y: 280 },
      beginnerDescription:
        'If the original save fails and rolls back, Salesforce cancels any Queueable job it tried to enqueue.',
      advancedDescription:
        'Prevents orphaned background work for records that were never committed.',
    },
    {
      id: 'job-1',
      label: 'Queueable Job #1',
      subtitle: 'execute(QueueableContext)',
      category: 'async',
      position: { x: 290, y: 120 },
      beginnerDescription:
        'Runs asynchronously in the background with your sObjects or custom wrapper data already attached.',
      advancedDescription:
        'Unlike `@future` (primitives only), Queueable accepts non-primitive types (sObjects, Lists, custom classes) and supports `Database.AllowsCallouts`.',
    },
    {
      id: 'job-2',
      label: 'Chained Job #2',
      subtitle: 'Depth 2 (default max 5)',
      category: 'async',
      position: { x: 580, y: 120 },
      beginnerDescription:
        'Job #1 can enqueue Job #2 when it finishes, keeping multi-step background workflows ordered.',
      advancedDescription:
        'Default stack depth limit is 5 chained jobs; override/configure depth with `AsyncOptions` passed to `System.enqueueJob(job, options)`.',
    },
    {
      id: 'finalizer',
      label: 'System.Finalizer',
      subtitle: 'Success / Unhandled Exception hook',
      category: 'boundary',
      position: { x: 430, y: 280 },
      beginnerDescription:
        'A Finalizer runs right after a Queueable job finishes or crashes so you can log errors or schedule a retry.',
      advancedDescription:
        'Attached via `System.attachFinalizer(this)`. Checks `context.getResult()` (`SUCCESS` vs `UNHANDLED_EXCEPTION`) to recover gracefully.',
    },
  ],
  edges: [
    { id: 'q-call-j1', source: 'sync-caller', target: 'job-1', label: 'System.enqueueJob()', kind: 'async' },
    { id: 'q-call-rb', source: 'sync-caller', target: 'sync-rollback', label: 'exception / rollback', kind: 'error' },
    { id: 'q-j1-j2', source: 'job-1', target: 'job-2', label: 'chain next job', kind: 'data' },
    { id: 'q-j1-fin', source: 'job-1', target: 'finalizer', label: 'on finish / fail', kind: 'error' },
    { id: 'q-j2-fin', source: 'job-2', target: 'finalizer', label: 'on finish / fail', kind: 'normal' },
  ],
  steps: [
    {
      id: 'qs1',
      order: 1,
      title: 'Enqueue from Synchronous Transaction',
      activeNodeIds: ['sync-caller'],
      activeEdgeIds: [],
      dataLabel: 'System.enqueueJob(new OrderSyncJob(orderIds))',
      transactionPhase: 'Synchronous Caller',
      beginnerExplanation:
        'The caller submits the work and gets back a Job ID immediately without making the user wait.',
      advancedExplanation:
        'Up to 50 jobs can be enqueued in a synchronous transaction. Supports optional 0–10 minute delay via `System.enqueueJob(job, delay)`.',
    },
    {
      id: 'qs2',
      order: 2,
      title: 'Failure Case: Caller Rollback Discards Job',
      activeNodeIds: ['sync-caller', 'sync-rollback'],
      activeEdgeIds: ['q-call-rb'],
      errorNodeIds: ['sync-rollback'],
      dataLabel: 'Enqueued job discarded',
      transactionPhase: 'Rollback',
      beginnerExplanation:
        'If the original save fails, Salesforce never runs the queued background job.',
      advancedExplanation:
        'Queueable jobs only enter execution after the enqueuing transaction commits successfully.',
    },
    {
      id: 'qs3',
      order: 3,
      title: 'Queueable Job #1 Executes Asynchronously',
      activeNodeIds: ['job-1'],
      activeEdgeIds: ['q-call-j1'],
      dataLabel: 'Non-primitive state (sObjects / Lists)',
      transactionPhase: 'Async Transaction #1',
      beginnerExplanation:
        'Job #1 runs later in its own transaction with fresh async limits and full access to passed objects.',
      advancedExplanation:
        'Attach a `System.Finalizer` inside `execute()` to capture unhandled exceptions and trigger logging or retry logic.',
    },
    {
      id: 'qs4',
      order: 4,
      title: 'Chain Job #2 from Inside Job #1',
      activeNodeIds: ['job-1', 'job-2'],
      activeEdgeIds: ['q-j1-j2'],
      dataLabel: 'Stack depth 2 of 5 (default)',
      transactionPhase: 'Async Transaction #2',
      beginnerExplanation:
        'Job #1 submits Job #2 so dependent steps happen strictly in order.',
      advancedExplanation:
        'Default chain stack depth is 5. Use `AsyncOptions` to configure maximum stack depth where supported.',
    },
    {
      id: 'qs5',
      order: 5,
      title: 'Transaction Finalizer Handles Completion/Errors',
      activeNodeIds: ['finalizer'],
      activeEdgeIds: ['q-j1-fin', 'q-j2-fin'],
      dataLabel: 'FinalizerContext.getResult()',
      transactionPhase: 'Finalizer Transaction',
      beginnerExplanation:
        'The Finalizer always runs afterward to record the outcome or recover from crashes.',
      advancedExplanation:
        'Ideal for resilient integration retries, error logging, and alerting when a Queueable hits an uncatchable limit exception.',
    },
  ],
  references: [
    {
      label: 'Salesforce Apex Developer Guide — Queueable Apex',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_queueing_jobs.htm',
    },
    {
      label: 'Salesforce Apex Developer Guide — Transaction Finalizers',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_transaction_finalizers.htm',
    },
  ],
};

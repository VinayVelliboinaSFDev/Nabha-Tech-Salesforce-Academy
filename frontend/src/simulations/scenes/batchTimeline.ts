import type { SimulationScene } from '../schema';

export const batchTimelineScene: SimulationScene = {
  schemaVersion: '2.0',
  id: 'batch-apex-timeline',
  title: 'Batch Apex Execution Timeline & Limit Resets',
  subtitle: 'Watch separate transaction boundaries reset SOQL, DML, and CPU meters on every execute() chunk.',
  mode: 'timeline',
  category: 'Async Apex',
  isTeachingModel: true,
  simplificationNote:
    'Simulated execution showing 2 execute() chunks for clarity. Default batch size is 200 (max 2,000), and each chunk runs in its own isolated transaction with reset governor limits.',
  codeSnippet: {
    language: 'apex',
    filename: 'InactiveAccountBatch.cls',
    source: `public class InactiveAccountBatch implements Database.Batchable<sObject> {
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator('SELECT Id FROM Account WHERE Active__c = false');
    }
    public void execute(Database.BatchableContext bc, List<Account> scope) {
        for (Account a : scope) { a.Status__c = 'Archived'; }
        Database.update(scope, false);
    }
    public void finish(Database.BatchableContext bc) {
        // Send summary email or chain next batch job
    }
}`,
  },
  entities: [
    { id: 'start', label: 'start(bc)', subtitle: 'Tx #1 · QueryLocator', kind: 'database', assetType: 'db-cylinder', icon: 'database', x: 110, y: 190, details: 'Runs once. QueryLocator can return up to 50 million rows.' },
    { id: 'chunk1', label: 'execute() Chunk 1', subtitle: 'Tx #2 · Fresh Limits', kind: 'queue', assetType: 'crate-batch', icon: 'crate', x: 380, y: 110, details: 'Isolated transaction #2 with completely reset governor limits.' },
    { id: 'chunk2', label: 'execute() Chunk 2', subtitle: 'Tx #3 · Fresh Limits', kind: 'queue', assetType: 'conveyor-belt', icon: 'crate', x: 380, y: 270, details: 'Isolated transaction #3 — unaffected if Chunk 1 fails.' },
    { id: 'finish', label: 'finish(bc)', subtitle: 'Tx #4 · Post-process', kind: 'boundary', assetType: 'mailbox-dispatch', icon: 'mail', x: 760, y: 190, details: 'Runs once after all chunks complete. Safe to chain next batch.' },
  ],
  edges: [
    { id: 'be1', source: 'start', target: 'chunk1', label: '200 rows', kind: 'async' },
    { id: 'be2', source: 'start', target: 'chunk2', label: '200 rows', kind: 'async' },
    { id: 'be3', source: 'chunk1', target: 'finish', label: 'committed', kind: 'normal' },
    { id: 'be4', source: 'chunk2', target: 'finish', label: 'committed', kind: 'normal' },
  ],
  params: [
    { id: 'recordVolume', label: 'Total Records', kind: 'slider', defaultValue: 400, min: 200, max: 1000, step: 200, affectsDescription: 'Adjusts simulated processing load per chunk.' },
  ],
  steps: [
    {
      id: 'bt1',
      order: 1,
      title: 'start() prepares QueryLocator',
      activeEntityIds: ['start'],
      activeEdgeIds: [],
      codeLines: [2, 3, 4],
      packetPayload: { queryLocator: 'SELECT Id FROM Account WHERE Active__c = false' },
      telemetry: {
        transactionId: 'tx-batch-start',
        transactionLabel: 'Tx #1: start()',
        resetOnEntry: true,
        soqlQueries: { used: 1, limit: 200 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 380, limit: 60000 },
        heapBytes: { used: 520000, limit: 12582912 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: '`start()` finds all matching records once and splits them into chunks.',
      advancedExplanation: 'Async limits apply (up to 200 SOQL, 60s CPU, 12 MB heap).',
    },
    {
      id: 'bt2',
      order: 2,
      title: 'execute() Chunk 1 (Limits Reset!)',
      activeEntityIds: ['chunk1'],
      activeEdgeIds: ['be1'],
      codeLines: [5, 6, 7, 8],
      packetPayload: { chunk: 1, size: 200, allOrNone: false },
      telemetry: {
        transactionId: 'tx-batch-c1',
        transactionLabel: 'Tx #2: execute() Chunk 1',
        resetOnEntry: true,
        soqlQueries: { used: 2, limit: 200 },
        dmlStatements: { used: 1, limit: 150 },
        cpuTimeMs: { used: 620, limit: 60000 },
        heapBytes: { used: 980000, limit: 12582912 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'Chunk 1 gets its very own fresh governor-limit budget.',
      advancedExplanation: 'Using `Database.update(scope, false)` allows valid records to commit even if a few rows hit validation errors.',
      interviewPrompt: {
        question: 'Does a DML failure in Chunk 1 roll back Chunk 2?',
        revealHint: 'No — every execute() chunk is its own isolated transaction.',
      },
    },
    {
      id: 'bt3',
      order: 3,
      title: 'execute() Chunk 2 (Limits Reset Again!)',
      activeEntityIds: ['chunk2'],
      activeEdgeIds: ['be2'],
      codeLines: [5, 6, 7, 8],
      packetPayload: { chunk: 2, size: 200, allOrNone: false },
      telemetry: {
        transactionId: 'tx-batch-c2',
        transactionLabel: 'Tx #3: execute() Chunk 2',
        resetOnEntry: true,
        soqlQueries: { used: 1, limit: 200 },
        dmlStatements: { used: 1, limit: 150 },
        cpuTimeMs: { used: 590, limit: 60000 },
        heapBytes: { used: 910000, limit: 12582912 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'Notice the transaction badge changes and counters reset cleanly for Chunk 2.',
      advancedExplanation: 'Without `Database.Stateful`, instance fields also reset between chunks.',
    },
    {
      id: 'bt4',
      order: 4,
      title: 'finish() wraps up & chains next batch',
      activeEntityIds: ['finish'],
      activeEdgeIds: ['be3', 'be4'],
      codeLines: [9, 10, 11],
      packetPayload: { jobStatus: 'Completed', chunksProcessed: 2 },
      telemetry: {
        transactionId: 'tx-batch-finish',
        transactionLabel: 'Tx #4: finish()',
        resetOnEntry: true,
        soqlQueries: { used: 1, limit: 200 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 140, limit: 60000 },
        heapBytes: { used: 320000, limit: 12582912 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'After all chunks finish, `finish()` runs once for notifications or chaining another job.',
      advancedExplanation: 'Chaining inside `finish()` guarantees strict sequential ordering across batch jobs.',
    },
  ],
  failureBranches: [
    {
      id: 'partial-dml',
      label: 'Partial DML Failure (allOrNone=false)',
      triggerStepId: 'bt2',
      errorType: 'Database.SaveResult error on 3 of 200 records',
      explanationBeginner: '197 valid Accounts still save while the 3 failing records return detailed error objects.',
      explanationAdvanced: 'Log failed `SaveResult.getErrors()` entries to a persistent Error_Log__c object for replay.',
    },
  ],
  references: [
    {
      label: 'Salesforce Apex Developer Guide — Using Batch Apex',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_batch_interface.htm',
    },
  ],
};

import type { SimulationScene } from '../schema';

export const apexCodeSyncScene: SimulationScene = {
  schemaVersion: '2.0',
  id: 'apex-bulk-trigger-code-sync',
  title: 'Bulkified Trigger: Code-to-Runtime Sync',
  subtitle: 'Line-by-line Apex execution synchronized with live 2D packets and governor-limit telemetry.',
  mode: 'code-sync',
  category: 'Apex Execution',
  isTeachingModel: true,
  simplificationNote:
    'Simulated execution illustrating how bulkification avoids SOQL-in-loop LimitException. Toggle "Bulkified" off or raise Record Volume to see telemetry breach synchronous governor limits.',
  codeSnippet: {
    language: 'apex',
    filename: 'CaseTriggerHandler.cls',
    source: `public with sharing class CaseTriggerHandler {
    public static void assignPriority(List<Case> newCases) {
        Set<Id> accountIds = new Set<Id>();
        for (Case c : newCases) {
            if (c.AccountId != null) {
                accountIds.add(c.AccountId);
            }
        }
        Map<Id, Account> accts = new Map<Id, Account>([
            SELECT Id, Industry FROM Account WHERE Id IN :accountIds
        ]);
        for (Case c : newCases) {
            Account a = accts.get(c.AccountId);
            if (a != null && a.Industry == 'Financial Services') {
                c.Priority = 'High';
            }
        }
    }
}`,
  },
  entities: [
    { id: 'trigger', label: 'CaseTrigger', subtitle: 'before insert (200 rows)', kind: 'apex', assetType: 'bolt-trigger', icon: 'zap', x: 90, y: 180, details: 'Receives up to 200 Case records in Trigger.new per batch chunk.' },
    { id: 'set-ids', label: 'Set<Id> accountIds', subtitle: 'Heap collection', kind: 'state', assetType: 'filing-cabinet', icon: 'cabinet', x: 320, y: 95, details: 'Deduplicates parent Account IDs in memory before querying.' },
    { id: 'soql', label: 'SOQL Query', subtitle: 'Single bulk SELECT', kind: 'database', assetType: 'db-cylinder', icon: 'database', x: 560, y: 95, details: 'Executes 1 SOQL query for all referenced Accounts instead of 1 per Case.', limitsNote: 'Sync limit: 100 SOQL queries per transaction.' },
    { id: 'map-accts', label: 'Map<Id, Account>', subtitle: 'O(1) lookup', kind: 'state', assetType: 'gauge-pillar', icon: 'gauge', x: 560, y: 270, details: 'Allows instant parent lookup inside the second loop with zero queries.' },
    { id: 'save', label: 'Trigger.new Mutated', subtitle: '0 extra DML', kind: 'boundary', assetType: 'building-multitenant', icon: 'building', x: 840, y: 180, details: 'Before-insert updates persist automatically with no extra DML statement.' },
  ],
  edges: [
    { id: 'e1', source: 'trigger', target: 'set-ids', label: 'collect IDs', kind: 'data' },
    { id: 'e2', source: 'set-ids', target: 'soql', label: 'WHERE Id IN :accountIds', kind: 'data' },
    { id: 'e3', source: 'soql', target: 'map-accts', label: 'Account rows', kind: 'data' },
    { id: 'e4', source: 'map-accts', target: 'save', label: 'set Priority', kind: 'normal' },
  ],
  params: [
    { id: 'recordVolume', label: 'Record Volume', kind: 'slider', defaultValue: 200, min: 50, max: 600, step: 50, affectsDescription: 'Scales simulated CPU, heap, and (if unbulkified) SOQL count.' },
    { id: 'bulkified', label: 'Bulkified Pattern', kind: 'toggle', defaultValue: true, affectsDescription: 'Disable to simulate placing SOQL inside a for-loop.' },
  ],
  steps: [
    {
      id: 'cs1',
      order: 1,
      title: 'Enter assignPriority(Trigger.new)',
      activeEntityIds: ['trigger'],
      activeEdgeIds: [],
      codeLines: [2, 3],
      variables: { 'newCases.size()': '200', accountIds: '{}' },
      packetPayload: { event: 'before insert', chunkSize: 200 },
      telemetry: {
        transactionId: 'tx-sync-1',
        transactionLabel: 'Sync DML Tx #1',
        soqlQueries: { used: 0, limit: 100 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 45, limit: 10000 },
        heapBytes: { used: 245760, limit: 6291456 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'Salesforce hands all incoming Cases to our handler method as a single list.',
      advancedExplanation: 'Trigger context passes up to 200 records per chunk in `Trigger.new` within a single synchronous transaction.',
      interviewPrompt: {
        question: 'If Data Loader inserts 450 Cases, how many times does the trigger execute?',
        revealHint: 'Three times: chunks of 200, 200, and 50.',
      },
    },
    {
      id: 'cs2',
      order: 2,
      title: 'Collect unique Account IDs',
      activeEntityIds: ['trigger', 'set-ids'],
      activeEdgeIds: ['e1'],
      codeLines: [4, 5, 6, 7, 8],
      variables: { 'accountIds.size()': '42', soqlUsed: '0' },
      packetPayload: { distinctAccountIds: 42 },
      telemetry: {
        transactionId: 'tx-sync-1',
        transactionLabel: 'Sync DML Tx #1',
        soqlQueries: { used: 0, limit: 100 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 110, limit: 10000 },
        heapBytes: { used: 390000, limit: 6291456 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'First loop simply gathers parent Account IDs into a Set (duplicates ignored automatically).',
      advancedExplanation: 'Zero database calls happen inside the loop; heap usage increases slightly for the `Set<Id>`.',
    },
    {
      id: 'cs3',
      order: 3,
      title: 'Execute single bulkified SOQL query',
      activeEntityIds: ['set-ids', 'soql', 'map-accts'],
      activeEdgeIds: ['e2', 'e3'],
      codeLines: [9, 10, 11],
      variables: { 'accts.size()': '42', soqlUsed: '1 / 100' },
      packetPayload: { soql: 'SELECT Id, Industry FROM Account WHERE Id IN :accountIds', rowsReturned: 42 },
      telemetry: {
        transactionId: 'tx-sync-1',
        transactionLabel: 'Sync DML Tx #1',
        soqlQueries: { used: 1, limit: 100 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 260, limit: 10000 },
        heapBytes: { used: 720000, limit: 6291456 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'One query fetches every needed Account at once and stores them in a Map for fast lookup.',
      advancedExplanation: 'Constructing `Map<Id, Account>` directly from SOQL avoids manual looping and keeps query count at O(1).',
    },
    {
      id: 'cs4',
      order: 4,
      title: 'Assign Priority in memory (0 extra DML)',
      activeEntityIds: ['map-accts', 'save'],
      activeEdgeIds: ['e4'],
      codeLines: [12, 13, 14, 15, 16, 17],
      variables: { updatedInMemory: '64', extraDml: '0 / 150' },
      packetPayload: { mutatedField: 'Priority = High', affectedCases: 64 },
      telemetry: {
        transactionId: 'tx-sync-1',
        transactionLabel: 'Sync DML Tx #1',
        soqlQueries: { used: 1, limit: 100 },
        dmlStatements: { used: 0, limit: 150 },
        cpuTimeMs: { used: 340, limit: 10000 },
        heapBytes: { used: 740000, limit: 6291456 },
        callouts: { used: 0, limit: 100 },
      },
      beginnerExplanation: 'Because this is a before-insert trigger, changing `c.Priority` saves automatically without an `update` statement.',
      advancedExplanation: 'With `with sharing`, record-level sharing is enforced for the running user when querying Accounts.',
    },
  ],
  failureBranches: [
    {
      id: 'soql-101',
      label: 'Simulate SOQL 101 LimitException',
      triggerStepId: 'cs3',
      errorType: 'System.LimitException: Too many SOQL queries: 101',
      explanationBeginner: 'When SOQL runs inside a loop over 101+ records, Salesforce immediately kills the transaction to protect the shared platform.',
      explanationAdvanced: 'LimitExceptions cannot be caught with try/catch. All uncommitted DML in this transaction rolls back.',
      telemetryOverride: {
        soqlQueries: { used: 101, limit: 100 },
      },
    },
  ],
  references: [
    {
      label: 'Salesforce Apex Developer Guide — Execution Governors and Limits',
      url: 'https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm',
    },
  ],
};

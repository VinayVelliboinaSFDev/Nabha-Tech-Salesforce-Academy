import { apiRequest } from './auth';

export interface ApprovedOperation {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  description: string;
  readOnly: true;
}

export interface SalesforceConfig {
  configured: boolean;
  missingEnvVars: string[];
  loginUrl: string;
  apiVersion: string;
  approvedScopes: string[];
  redirectUri: string | null;
  apexExecutionSupported: false;
  approvedOperations: ApprovedOperation[];
}

export interface SalesforceConnectionSummary {
  id: string;
  orgId: string;
  sfUserId: string;
  sfUsername: string;
  displayName: string;
  instanceUrl: string;
  loginUrl: string;
  scopes: string[];
  status: 'CONNECTED' | 'REVOKED' | 'ERROR';
  connectedAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  lastError: string | null;
}

export type SalesforceEnvironment = 'production' | 'sandbox';

export interface SalesforceStatus {
  configured: boolean;
  connected: boolean;
  connection: SalesforceConnectionSummary | null;
  mode?: 'account' | 'guest';
  sessionExpiresAt?: string | null;
}

export interface SObjectSummary {
  name: string;
  label: string;
  custom: boolean;
  queryable: boolean;
  createable: boolean;
}

export interface SObjectDescribeField {
  name: string;
  label: string;
  type: string;
  nillable: boolean;
  custom: boolean;
}

export interface SObjectDescribeResult {
  name: string;
  label: string;
  custom: boolean;
  fields: SObjectDescribeField[];
}

export interface SoqlQueryResult {
  executedQuery: string;
  totalSize: number;
  done: boolean;
  records: Array<Record<string, unknown>>;
}

export interface ApexClassSummary {
  id: string;
  name: string;
  apiVersion: number;
  status: string;
  lengthWithoutComments: number;
  lastModifiedDate: string;
}

export interface ApexClassDetail extends ApexClassSummary {
  body: string;
}

export interface ExecuteAnonymousResult {
  compiled: boolean;
  compileProblem: string | null;
  success: boolean;
  line: number;
  column: number;
  exceptionMessage: string | null;
  exceptionStackTrace: string | null;
  executedIn: 'live-salesforce-org';
}

export interface DeployApexClassResult {
  mode: 'created' | 'updated';
  success: boolean;
  state: string;
  classId: string | null;
  name: string;
  errorMessage: string | null;
  errors: string[];
  deployedTo: 'live-salesforce-org';
}

export interface SalesforceAuditLogItem {
  id: string;
  action: string;
  status: 'SUCCESS' | 'FAILURE' | 'DENIED';
  target: string | null;
  durationMs: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface SalesforceAuditLogPage {
  items: SalesforceAuditLogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const salesforceApi = {
  getConfig() {
    return apiRequest<SalesforceConfig>('/integrations/salesforce/config');
  },
  getStatus(accessToken: string) {
    return apiRequest<SalesforceStatus>('/integrations/salesforce/status', {
      accessToken,
    });
  },
  connect(accessToken: string) {
    return apiRequest<{ authorizationUrl: string; expiresAt: string }>(
      '/integrations/salesforce/connect',
      { method: 'POST', accessToken },
    );
  },
  disconnect(accessToken: string) {
    return apiRequest<{ message: string; remoteRevoked: boolean }>(
      '/integrations/salesforce/connection',
      { method: 'DELETE', accessToken },
    );
  },
  getLimits(accessToken: string) {
    return apiRequest<Record<string, unknown>>(
      '/integrations/salesforce/ops/limits',
      { accessToken },
    );
  },
  listSObjects(accessToken: string) {
    return apiRequest<{ count: number; sobjects: SObjectSummary[] }>(
      '/integrations/salesforce/ops/sobjects',
      { accessToken },
    );
  },
  describeSObject(accessToken: string, sobject: string) {
    return apiRequest<SObjectDescribeResult>(
      `/integrations/salesforce/ops/describe/${encodeURIComponent(sobject)}`,
      { accessToken },
    );
  },
  runQuery(accessToken: string, query: string) {
    return apiRequest<SoqlQueryResult>('/integrations/salesforce/ops/query', {
      method: 'POST',
      accessToken,
      body: JSON.stringify({ query }),
    });
  },
  getAuditLogs(accessToken: string, page = 1, limit = 15) {
    return apiRequest<SalesforceAuditLogPage>(
      `/integrations/salesforce/audit-logs?page=${page}&limit=${limit}`,
      { accessToken },
    );
  },
  // Workbench-style direct session endpoints (no Nabha Tech account required; HttpOnly cookie)
  getGuestStatus() {
    return apiRequest<SalesforceStatus>('/integrations/salesforce/guest/status');
  },
  connectGuest(environment: SalesforceEnvironment) {
    return apiRequest<{ authorizationUrl: string; expiresAt: string }>(
      '/integrations/salesforce/guest/connect',
      { method: 'POST', body: JSON.stringify({ environment }) },
    );
  },
  disconnectGuest() {
    return apiRequest<{ message: string; remoteRevoked: boolean }>(
      '/integrations/salesforce/guest/connection',
      { method: 'DELETE' },
    );
  },
  getGuestLimits() {
    return apiRequest<Record<string, unknown>>(
      '/integrations/salesforce/guest/ops/limits',
    );
  },
  listGuestSObjects() {
    return apiRequest<{ count: number; sobjects: SObjectSummary[] }>(
      '/integrations/salesforce/guest/ops/sobjects',
    );
  },
  describeGuestSObject(sobject: string) {
    return apiRequest<SObjectDescribeResult>(
      `/integrations/salesforce/guest/ops/describe/${encodeURIComponent(sobject)}`,
    );
  },
  runGuestQuery(query: string) {
    return apiRequest<SoqlQueryResult>(
      '/integrations/salesforce/guest/ops/query',
      { method: 'POST', body: JSON.stringify({ query }) },
    );
  },
  // Tooling API Apex Classes (Account & Guest modes)
  listApexClasses(accessToken: string) {
    return apiRequest<{ count: number; classes: ApexClassSummary[] }>(
      '/integrations/salesforce/ops/apex-classes',
      { accessToken },
    );
  },
  getApexClass(accessToken: string, classId: string) {
    return apiRequest<ApexClassDetail>(
      `/integrations/salesforce/ops/apex-classes/${encodeURIComponent(classId)}`,
      { accessToken },
    );
  },
  executeAnonymousApex(accessToken: string, code: string) {
    return apiRequest<ExecuteAnonymousResult>(
      '/integrations/salesforce/ops/apex/execute',
      {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ code, confirmLiveExecution: true }),
      },
    );
  },
  deployApexClass(
    accessToken: string,
    payload: { name: string; body: string; classId?: string; apiVersion?: number },
  ) {
    return apiRequest<DeployApexClassResult>(
      '/integrations/salesforce/ops/apex-classes/deploy',
      {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ ...payload, confirmDeploy: true }),
      },
    );
  },
  listGuestApexClasses() {
    return apiRequest<{ count: number; classes: ApexClassSummary[] }>(
      '/integrations/salesforce/guest/ops/apex-classes',
    );
  },
  getGuestApexClass(classId: string) {
    return apiRequest<ApexClassDetail>(
      `/integrations/salesforce/guest/ops/apex-classes/${encodeURIComponent(classId)}`,
    );
  },
  executeGuestAnonymousApex(code: string) {
    return apiRequest<ExecuteAnonymousResult>(
      '/integrations/salesforce/guest/ops/apex/execute',
      {
        method: 'POST',
        body: JSON.stringify({ code, confirmLiveExecution: true }),
      },
    );
  },
  deployGuestApexClass(payload: {
    name: string;
    body: string;
    classId?: string;
    apiVersion?: number;
  }) {
    return apiRequest<DeployApexClassResult>(
      '/integrations/salesforce/guest/ops/apex-classes/deploy',
      {
        method: 'POST',
        body: JSON.stringify({ ...payload, confirmDeploy: true }),
      },
    );
  },
};

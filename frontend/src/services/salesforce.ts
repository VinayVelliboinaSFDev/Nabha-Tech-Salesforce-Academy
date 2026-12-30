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

export interface SalesforceStatus {
  configured: boolean;
  connected: boolean;
  connection: SalesforceConnectionSummary | null;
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
};

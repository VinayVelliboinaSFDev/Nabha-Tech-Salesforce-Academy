import { BadRequestException } from '@nestjs/common';

/**
 * Least-privilege OAuth scopes approved for V1.8 Developer Org integration.
 * Intentionally excludes broad scopes such as `full`, `visualforce`, or `pardot_api`.
 */
export const APPROVED_SALESFORCE_SCOPES = [
  'api',
  'refresh_token',
  'openid',
  'id',
  'profile',
] as const;

export type ApprovedScope = (typeof APPROVED_SALESFORCE_SCOPES)[number];

const APPROVED_SCOPE_SET = new Set<string>(APPROVED_SALESFORCE_SCOPES);

const ALLOWED_SALESFORCE_HOST_SUFFIXES = [
  '.salesforce.com',
  '.force.com',
  '.salesforce-setup.com',
] as const;

const SOBJECT_API_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,79}$/;

const FORBIDDEN_SOQL_PATTERNS: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  { pattern: /;/, reason: 'Semicolons are not permitted in SOQL queries.' },
  { pattern: /--|\/\*|\*\//, reason: 'SQL/SOQL comments are not permitted.' },
  {
    pattern: /\b(INSERT|UPDATE|DELETE|UPSERT|MERGE|UNDELETE|DROP|ALTER|GRANT)\b/i,
    reason: 'Only read-only SELECT queries are permitted.',
  },
];

export const MAX_SOQL_QUERY_LENGTH = 1000;
export const DEFAULT_SOQL_LIMIT = 50;
export const MAX_APEX_SOURCE_LENGTH = 100_000;
export const MAX_ANON_APEX_LENGTH = 20_000;

const SALESFORCE_ID_PATTERN = /^[A-Za-z0-9]{15}(?:[A-Za-z0-9]{3})?$/;
const APEX_CLASS_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

export function validateSalesforceRecordId(id: string): string {
  const trimmed = id.trim();
  if (!SALESFORCE_ID_PATTERN.test(trimmed)) {
    throw new BadRequestException('Invalid Salesforce record ID format.');
  }
  return trimmed;
}

export function validateApexClassName(name: string): string {
  const trimmed = name.trim();
  if (!APEX_CLASS_NAME_PATTERN.test(trimmed)) {
    throw new BadRequestException(
      'Invalid Apex class name. Start with a letter and use up to 40 letters, numbers, or underscores.',
    );
  }
  return trimmed;
}

export function validateApexSource(body: string): string {
  if (typeof body !== 'string' || body.trim().length === 0) {
    throw new BadRequestException('Apex class body cannot be empty.');
  }
  if (body.length > MAX_APEX_SOURCE_LENGTH) {
    throw new BadRequestException(
      `Apex class body exceeds the ${MAX_APEX_SOURCE_LENGTH} character limit.`,
    );
  }
  return body;
}

export function validateAnonymousApex(code: string): string {
  if (typeof code !== 'string' || code.trim().length === 0) {
    throw new BadRequestException('Anonymous Apex code cannot be empty.');
  }
  if (code.length > MAX_ANON_APEX_LENGTH) {
    throw new BadRequestException(
      `Anonymous Apex exceeds the ${MAX_ANON_APEX_LENGTH} character limit.`,
    );
  }
  return code;
}

export function parseAndValidateScopes(rawScopes: string): string[] {
  const requested = rawScopes
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (requested.length === 0) {
    throw new Error('At least one Salesforce OAuth scope must be configured');
  }

  const invalid = requested.filter((scope) => !APPROVED_SCOPE_SET.has(scope));
  if (invalid.length > 0) {
    throw new Error(
      `Disallowed Salesforce OAuth scope(s): ${invalid.join(', ')}. Allowed least-privilege scopes: ${APPROVED_SALESFORCE_SCOPES.join(', ')}`,
    );
  }

  return Array.from(new Set(requested));
}

/**
 * Validates that a Salesforce instance/login URL is HTTPS and belongs to an
 * official Salesforce domain suffix to prevent SSRF attacks.
 */
export function validateSalesforceUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new BadRequestException('Invalid Salesforce URL.');
  }

  if (parsed.protocol !== 'https:') {
    throw new BadRequestException('Salesforce URL must use HTTPS.');
  }

  if (parsed.username || parsed.password) {
    throw new BadRequestException('Salesforce URL must not contain credentials.');
  }

  const host = parsed.hostname.toLowerCase();
  const isAllowed = ALLOWED_SALESFORCE_HOST_SUFFIXES.some(
    (suffix) => host === suffix.slice(1) || host.endsWith(suffix),
  );

  if (!isAllowed) {
    throw new BadRequestException(
      `Untrusted Salesforce host: ${parsed.hostname}`,
    );
  }

  return parsed.origin;
}

/**
 * Validates a Salesforce SObject API name (standard or custom, e.g. Account, My_Obj__c).
 */
export function validateSObjectName(name: string): string {
  const trimmed = name.trim();
  if (!SOBJECT_API_NAME_PATTERN.test(trimmed)) {
    throw new BadRequestException(
      'Invalid SObject API name. Use letters, numbers, and underscores only.',
    );
  }
  return trimmed;
}

/**
 * Validates a restricted, read-only SOQL query string.
 * Does NOT claim to execute Apex; enforces SELECT-only and length bounds.
 */
export function validateReadOnlySoql(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  if (trimmed.length === 0) {
    throw new BadRequestException('SOQL query cannot be empty.');
  }
  if (trimmed.length > MAX_SOQL_QUERY_LENGTH) {
    throw new BadRequestException(
      `SOQL query exceeds the maximum length of ${MAX_SOQL_QUERY_LENGTH} characters.`,
    );
  }
  if (!/^SELECT\b/i.test(trimmed)) {
    throw new BadRequestException(
      'Only read-only SELECT SOQL queries are permitted.',
    );
  }

  for (const rule of FORBIDDEN_SOQL_PATTERNS) {
    if (rule.pattern.test(trimmed)) {
      throw new BadRequestException(rule.reason);
    }
  }

  // Enforce a safe LIMIT clause if the user did not supply one.
  if (!/\bLIMIT\s+\d+\s*$/i.test(trimmed)) {
    return `${trimmed} LIMIT ${DEFAULT_SOQL_LIMIT}`;
  }

  return trimmed;
}

export const APPROVED_OPERATIONS_CATALOG: ReadonlyArray<{
  id: string;
  method: 'GET' | 'POST';
  path: string;
  description: string;
  readOnly: true;
}> = [
  {
    id: 'limits',
    method: 'GET',
    path: '/services/data/v{version}/limits',
    description: 'Inspect Developer Org API usage and daily limits.',
    readOnly: true,
  },
  {
    id: 'sobjects',
    method: 'GET',
    path: '/services/data/v{version}/sobjects',
    description: 'List queryable standard and custom SObjects (metadata summary).',
    readOnly: true,
  },
  {
    id: 'describe',
    method: 'GET',
    path: '/services/data/v{version}/sobjects/{sobject}/describe',
    description: 'Describe fields and relationships for a single SObject.',
    readOnly: true,
  },
  {
    id: 'query',
    method: 'GET',
    path: '/services/data/v{version}/query?q=SELECT...',
    description: 'Run a restricted, read-only SOQL SELECT query (auto-capped at 50 rows if LIMIT omitted).',
    readOnly: true,
  },
];

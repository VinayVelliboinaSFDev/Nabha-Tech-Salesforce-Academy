export type MockObjectType = 'Account' | 'Contact' | 'Case';

export interface MockRecord {
  Id: string;
  objectType: MockObjectType;
  fields: Record<string, string | number | boolean>;
}

export interface SimulatorCounters {
  soqlQueries: number;
  soqlLimit: number;
  dmlStatements: number;
  dmlLimit: number;
  statementsExecuted: number;
  statementsLimit: number;
  heapBytesEstimate: number;
  heapLimitBytes: number;
}

export interface SimulatorError {
  line: number;
  kind: 'SYNTAX' | 'UNSUPPORTED' | 'LIMIT_EXCEPTION' | 'RUNTIME';
  message: string;
}

export interface SimulatorResult {
  simulated: true;
  ok: boolean;
  logs: string[];
  queryResults: Array<{
    line: number;
    objectType: MockObjectType;
    rowCount: number;
    rows: MockRecord[];
  }>;
  errors: SimulatorError[];
  counters: SimulatorCounters;
  mockRecords: MockRecord[];
  explanation: string;
}

export const INITIAL_MOCK_RECORDS: ReadonlyArray<MockRecord> = [
  { Id: '001SIM000000001', objectType: 'Account', fields: { Name: 'Acme Financial', Industry: 'Financial Services', Active: true } },
  { Id: '001SIM000000002', objectType: 'Account', fields: { Name: 'Northstar Health', Industry: 'Healthcare', Active: true } },
  { Id: '001SIM000000003', objectType: 'Account', fields: { Name: 'Legacy Retail', Industry: 'Retail', Active: false } },
  { Id: '003SIM000000001', objectType: 'Contact', fields: { FirstName: 'Asha', LastName: 'Verma', AccountId: '001SIM000000001' } },
  { Id: '003SIM000000002', objectType: 'Contact', fields: { FirstName: 'Rohan', LastName: 'Patel', AccountId: '001SIM000000002' } },
  { Id: '500SIM000000001', objectType: 'Case', fields: { Subject: 'Login timeout', Priority: 'High', Status: 'New' } },
  { Id: '500SIM000000002', objectType: 'Case', fields: { Subject: 'Invoice question', Priority: 'Medium', Status: 'Working' } },
];

const SOQL_LIMIT = 100;
const DML_LIMIT = 150;
const MAX_STATEMENTS = 500;
const MAX_SOURCE_LENGTH = 8_000;
const MAX_LOOP_ITERATIONS = 250;
const HEAP_LIMIT = 6 * 1024 * 1024;

const FORBIDDEN_PATTERNS: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  { pattern: /\beval\s*\(/i, reason: '`eval()` is not valid Apex and is blocked.' },
  { pattern: /\bnew\s+Function\b/i, reason: '`Function` constructor is blocked.' },
  { pattern: /\brequire\s*\(/i, reason: 'Node `require()` is blocked.' },
  { pattern: /\bprocess\./i, reason: 'Host `process` access is blocked.' },
  { pattern: /\b(window|document|globalThis)\./i, reason: 'Browser globals are blocked.' },
  { pattern: /\b(HttpRequest|HttpResponse|Database\.executeBatch|@future|System\.enqueueJob)\b/i, reason: 'Callouts and async execution are outside this V1.7 simulator subset.' },
  { pattern: /\bwhile\s*\(/i, reason: '`while` loops are not supported in the V1.7 subset; use bounded `for (Integer i = 0; i < N; i++)`.' },
];

function formatValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`;
  return String(value ?? 'null');
}

function evalExpression(
  raw: string,
  vars: Map<string, string | number | boolean | string[]>,
): string | number | boolean {
  const expr = raw.trim();
  if (!expr) return '';

  // String concatenation separated by '+' (ignoring '+' inside single quotes)
  const parts: string[] = [];
  let current = '';
  let inQuote = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && expr[i - 1] !== '\\') {
      inQuote = !inQuote;
      current += ch;
    } else if (ch === '+' && !inQuote) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());

  if (parts.length > 1) {
    const evaluated = parts.map((p) => evalExpression(p, vars));
    const allNumbers = evaluated.every((v) => typeof v === 'number');
    if (allNumbers) {
      return (evaluated as number[]).reduce((acc, n) => acc + n, 0);
    }
    return evaluated.map(formatValue).join('');
  }

  // Single-quoted string literal
  if (expr.startsWith("'") && expr.endsWith("'") && expr.length >= 2) {
    return expr.slice(1, -1);
  }
  if (expr === 'true') return true;
  if (expr === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);

  // List/Set .size()
  const sizeMatch = /^([A-Za-z_]\w*)\.size\(\)$/.exec(expr);
  if (sizeMatch) {
    const target = vars.get(sizeMatch[1]);
    return Array.isArray(target) ? target.length : 0;
  }

  if (vars.has(expr)) {
    const val = vars.get(expr);
    return Array.isArray(val) ? formatValue(val) : (val ?? '');
  }

  return expr;
}

export function simulateApex(source: string): SimulatorResult {
  const mockRecords: MockRecord[] = INITIAL_MOCK_RECORDS.map((r) => ({
    ...r,
    fields: { ...r.fields },
  }));
  const counters: SimulatorCounters = {
    soqlQueries: 0,
    soqlLimit: SOQL_LIMIT,
    dmlStatements: 0,
    dmlLimit: DML_LIMIT,
    statementsExecuted: 0,
    statementsLimit: MAX_STATEMENTS,
    heapBytesEstimate: 1024,
    heapLimitBytes: HEAP_LIMIT,
  };
  const logs: string[] = [];
  const queryResults: SimulatorResult['queryResults'] = [];
  const errors: SimulatorError[] = [];
  const vars = new Map<string, string | number | boolean | string[]>();

  if (source.length > MAX_SOURCE_LENGTH) {
    return {
      simulated: true,
      ok: false,
      logs,
      queryResults,
      errors: [
        {
          line: 1,
          kind: 'LIMIT_EXCEPTION',
          message: `Source exceeds maximum allowed length (${MAX_SOURCE_LENGTH} chars).`,
        },
      ],
      counters,
      mockRecords,
      explanation: 'Input rejected before parsing to enforce simulator request limits.',
    };
  }

  const lines = source.split('\n');

  // Pre-scan for blocked / unsupported dangerous constructs
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//')) continue;
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.pattern.test(line)) {
        errors.push({
          line: i + 1,
          kind: 'UNSUPPORTED',
          message: rule.reason,
        });
      }
    }
  }
  if (errors.length > 0) {
    return {
      simulated: true,
      ok: false,
      logs,
      queryResults,
      errors,
      counters,
      mockRecords,
      explanation:
        'Execution blocked cleanly. This simulator supports only a documented safe subset and never runs arbitrary code.',
    };
  }

  const executeSingleStatement = (rawLine: string, lineNumber: number): boolean => {
    const line = rawLine.trim();
    if (!line || line.startsWith('//')) return true;

    counters.statementsExecuted += 1;
    counters.heapBytesEstimate += line.length * 4;
    if (counters.statementsExecuted > MAX_STATEMENTS) {
      errors.push({
        line: lineNumber,
        kind: 'LIMIT_EXCEPTION',
        message: `Simulator execution cap reached (${MAX_STATEMENTS} statements).`,
      });
      return false;
    }

    // System.debug(...)
    const debugMatch = /^System\.debug\((.*)\);$/i.exec(line);
    if (debugMatch) {
      const value = evalExpression(debugMatch[1], vars);
      logs.push(`USER_DEBUG [${lineNumber}]: ${formatValue(value)}`);
      return true;
    }

    // List<String> name = new List<String>();
    const listDecl = /^List<String>\s+([A-Za-z_]\w*)\s*=\s*new\s+List<String>\(\);$/i.exec(line);
    if (listDecl) {
      vars.set(listDecl[1], []);
      return true;
    }

    // listName.add(...);
    const listAdd = /^([A-Za-z_]\w*)\.add\((.*)\);$/i.exec(line);
    if (listAdd) {
      const existing = vars.get(listAdd[1]);
      if (!Array.isArray(existing)) {
        errors.push({
          line: lineNumber,
          kind: 'RUNTIME',
          message: `Variable "${listAdd[1]}" is not an initialized List<String>.`,
        });
        return false;
      }
      const val = formatValue(evalExpression(listAdd[2], vars));
      existing.push(val);
      counters.heapBytesEstimate += val.length * 2;
      return true;
    }

    // Mock SOQL: [SELECT ... FROM Account|Contact|Case (LIMIT N)?];
    const soqlMatch = /\[SELECT\s+.+?\s+FROM\s+(Account|Contact|Case)(?:\s+LIMIT\s+(\d+))?\s*\];$/i.exec(line);
    if (soqlMatch) {
      counters.soqlQueries += 1;
      if (counters.soqlQueries > SOQL_LIMIT) {
        errors.push({
          line: lineNumber,
          kind: 'LIMIT_EXCEPTION',
          message: `System.LimitException: Too many SOQL queries: ${counters.soqlQueries}`,
        });
        return false;
      }
      const objectType =
        (soqlMatch[1].charAt(0).toUpperCase() +
          soqlMatch[1].slice(1).toLowerCase()) as MockObjectType;
      const limit = soqlMatch[2] ? Math.max(0, Number(soqlMatch[2])) : 200;
      const rows = mockRecords
        .filter((r) => r.objectType === objectType)
        .slice(0, limit);
      queryResults.push({ line: lineNumber, objectType, rowCount: rows.length, rows });
      logs.push(`SOQL_EXECUTE [${lineNumber}]: ${objectType} returned ${rows.length} mock row(s).`);
      return true;
    }

    // Mock DML: insert/update/delete Account|Contact|Case 'Name';
    const dmlMatch = /^(insert|update|delete)\s+(Account|Contact|Case)(?:\s+'([^']*)')?;$/i.exec(line);
    if (dmlMatch) {
      counters.dmlStatements += 1;
      if (counters.dmlStatements > DML_LIMIT) {
        errors.push({
          line: lineNumber,
          kind: 'LIMIT_EXCEPTION',
          message: `System.LimitException: Too many DML statements: ${counters.dmlStatements}`,
        });
        return false;
      }
      const op = dmlMatch[1].toLowerCase();
      const objectType =
        (dmlMatch[2].charAt(0).toUpperCase() +
          dmlMatch[2].slice(1).toLowerCase()) as MockObjectType;
      const label = dmlMatch[3] || `Simulated ${objectType}`;
      if (op === 'insert') {
        const idNum = String(mockRecords.length + 1).padStart(6, '0');
        mockRecords.push({
          Id: `SIM${idNum}`,
          objectType,
          fields: { Name: label },
        });
      }
      logs.push(`DML_BEGIN [${lineNumber}]: ${op.toUpperCase()} ${objectType} (${label})`);
      return true;
    }

    // Primitive variable declaration: String x = '...'; | Integer n = 5; | Boolean b = true;
    const varDecl = /^(String|Integer|Decimal|Boolean|Id)\s+([A-Za-z_]\w*)\s*=\s*(.+);$/i.exec(line);
    if (varDecl) {
      vars.set(varDecl[2], evalExpression(varDecl[3], vars));
      return true;
    }

    // Reassignment: x = ...;
    const assignMatch = /^([A-Za-z_]\w*)\s*=\s*(.+);$/.exec(line);
    if (assignMatch && vars.has(assignMatch[1])) {
      vars.set(assignMatch[1], evalExpression(assignMatch[2], vars));
      return true;
    }

    errors.push({
      line: lineNumber,
      kind: 'UNSUPPORTED',
      message: `Unsupported syntax in V1.7 simulator subset: "${line}"`,
    });
    return false;
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//')) continue;

    // Bounded for loop: for (Integer i = 0; i < N; i++) { ... }
    const forMatch = /^for\s*\(\s*Integer\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*<\s*(\d+)\s*;\s*\1\+\+\s*\)\s*\{$/i.exec(trimmed);
    if (forMatch) {
      const loopVar = forMatch[1];
      const start = Number(forMatch[2]);
      const end = Number(forMatch[3]);
      if (end - start > MAX_LOOP_ITERATIONS) {
        errors.push({
          line: i + 1,
          kind: 'LIMIT_EXCEPTION',
          message: `Loop exceeds simulator max iterations (${MAX_LOOP_ITERATIONS}).`,
        });
        break;
      }
      const bodyLines: Array<{ text: string; lineNo: number }> = [];
      let closeIdx = -1;
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim() === '}') {
          closeIdx = j;
          break;
        }
        bodyLines.push({ text: lines[j], lineNo: j + 1 });
      }
      if (closeIdx === -1) {
        errors.push({ line: i + 1, kind: 'SYNTAX', message: 'Unclosed `{` in `for` loop.' });
        break;
      }
      let aborted = false;
      for (let k = start; k < end; k++) {
        vars.set(loopVar, k);
        for (const stmt of bodyLines) {
          if (!executeSingleStatement(stmt.text, stmt.lineNo)) {
            aborted = true;
            break;
          }
        }
        if (aborted) break;
      }
      if (aborted) break;
      i = closeIdx;
      continue;
    }

    if (!executeSingleStatement(lines[i], i + 1)) {
      break;
    }
  }

  return {
    simulated: true,
    ok: errors.length === 0,
    logs,
    queryResults,
    errors,
    counters,
    mockRecords,
    explanation:
      errors.length === 0
        ? `Simulated ${counters.statementsExecuted} statement(s) using ${counters.soqlQueries}/${SOQL_LIMIT} SOQL and ${counters.dmlStatements}/${DML_LIMIT} DML. Not executed on a live Salesforce org.`
        : 'Simulation stopped due to an error or unsupported syntax. Fix the highlighted line and re-run.',
  };
}

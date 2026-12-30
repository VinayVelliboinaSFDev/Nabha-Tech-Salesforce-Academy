import { describe, expect, it } from 'vitest';
import { simulateApex } from './simulator';

describe('V1.7 Scoped Apex Simulator', () => {
  it('executes primitives, System.debug, Lists, bounded loops, mock SOQL, and mock DML', () => {
    const result = simulateApex(`
      String name = 'Nabha';
      System.debug('Hello ' + name);
      List<String> items = new List<String>();
      items.add('a');
      items.add('b');
      System.debug('Count: ' + items.size());
      [SELECT Id, Name FROM Account LIMIT 2];
      insert Account 'New Simulated Acct';
      for (Integer i = 0; i < 2; i++) {
          System.debug('Step ' + i);
      }
    `);

    expect(result.simulated).toBe(true);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.counters.soqlQueries).toBe(1);
    expect(result.counters.dmlStatements).toBe(1);
    expect(result.queryResults[0].rowCount).toBe(2);
    expect(result.logs.some((l) => l.includes('Hello Nabha'))).toBe(true);
    expect(result.logs.some((l) => l.includes('Count: 2'))).toBe(true);
  });

  it('throws simulated LimitException when SOQL exceeds 100 in a loop', () => {
    const result = simulateApex(`
      for (Integer i = 0; i < 105; i++) {
          [SELECT Id FROM Account LIMIT 1];
      }
    `);

    expect(result.ok).toBe(false);
    expect(result.errors[0].kind).toBe('LIMIT_EXCEPTION');
    expect(result.errors[0].message).toContain('101');
  });

  it('blocks dangerous and unsupported constructs without executing host code', () => {
    const payloads = [
      'eval("1+1");',
      'new Function("return 1")();',
      'require("fs");',
      'process.env.SECRET;',
      'HttpRequest req = new HttpRequest();',
      'while (true) { System.debug("x"); }',
    ];

    for (const code of payloads) {
      const result = simulateApex(code);
      expect(result.ok).toBe(false);
      expect(result.errors[0].kind).toBe('UNSUPPORTED');
    }
  });
});

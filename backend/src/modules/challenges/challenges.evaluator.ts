import type { CodingTestRule } from './challenges.data';

export interface CodingTestResult {
  id: string;
  label: string;
  isHidden: boolean;
  passed: boolean;
  message: string;
}

export const MAX_CHALLENGE_SOURCE_LENGTH = 10_000;

/**
 * Strips single-line and block comments so commented-out keywords cannot fool
 * static grading checks. Pure string processing — ZERO eval/Function/host execution.
 */
export function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ');
}

/**
 * Safely evaluates a coding challenge against server-side public & hidden rules.
 * Hidden test expected patterns/outputs are NEVER returned to the client.
 */
export function evaluateCodingSubmission(
  sourceCode: string,
  tests: ReadonlyArray<CodingTestRule>,
): {
  passedCount: number;
  totalCount: number;
  passedAll: boolean;
  results: CodingTestResult[];
} {
  const sanitized = stripComments(sourceCode.slice(0, MAX_CHALLENGE_SOURCE_LENGTH));
  const results: CodingTestResult[] = [];
  let passedCount = 0;

  for (const rule of tests) {
    const regex = new RegExp(rule.pattern, rule.flags ?? '');
    const matched = regex.test(sanitized);
    const passed = rule.kind === 'mustMatch' ? matched : !matched;
    if (passed) {
      passedCount += 1;
    }

    // IMPORTANT: Never leak hidden rule regexes or expected outputs.
    const message = passed
      ? 'Passed'
      : rule.isHidden
        ? `Failed — ${rule.failureHint}`
        : `Failed — ${rule.failureHint}${rule.expectedDescription ? ` (${rule.expectedDescription})` : ''}`;

    results.push({
      id: rule.id,
      label: rule.label,
      isHidden: rule.isHidden,
      passed,
      message,
    });
  }

  return {
    passedCount,
    totalCount: tests.length,
    passedAll: passedCount === tests.length,
    results,
  };
}

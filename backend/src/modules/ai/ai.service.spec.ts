import { HttpException, HttpStatus } from '@nestjs/common';
import { resetEnvCacheForTesting } from '../../config/env';
import type { PrismaService } from '../../prisma/prisma.service';
import { buildSafeSystemPrompt, scrubSensitiveData } from './ai.prompt';
import { AiAssistantService } from './ai.service';

describe('AiAssistantService (grounding, privacy, quotas & honesty)', () => {
  const originalEnv = process.env;
  const mockPrisma = {
    aiUsageLog: {
      count: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
  };

  let service: AiAssistantService;

  beforeEach(() => {
    jest.clearAllMocks();
    resetEnvCacheForTesting();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://u:p@localhost:5432/db?schema=public',
      JWT_ACCESS_SECRET: 'a'.repeat(40),
      AI_PROVIDER: 'grounded-local',
      AI_DAILY_QUOTA: '2',
    };
    service = new AiAssistantService(mockPrisma as unknown as PrismaService);
  });

  afterAll(() => {
    process.env = originalEnv;
    resetEnvCacheForTesting();
  });

  it('scrubs emails, bearer tokens, Salesforce Org IDs, and API keys', () => {
    const raw =
      'Email dev@acme.com token Bearer abc123.xyz org 00D000000000001 key sk-1234567890abcdef1234';
    const cleaned = scrubSensitiveData(raw);
    expect(cleaned).not.toContain('dev@acme.com');
    expect(cleaned).not.toContain('abc123.xyz');
    expect(cleaned).not.toContain('00D000000000001');
    expect(cleaned).not.toContain('sk-1234567890abcdef1234');
    expect(cleaned).toContain('[REDACTED_EMAIL]');
    expect(cleaned).toContain('[REDACTED_ORG_ID]');
  });

  it('instructs assistant NEVER to claim code was executed when no result exists', () => {
    const prompt = buildSafeSystemPrompt('debug', false);
    expect(prompt).toMatch(/NO execution result was provided/i);
    expect(prompt).toMatch(/NEVER claim that you ran/i);
  });

  it('returns grounded academy sources, honors no-execution notice, and logs usage without raw prompts', async () => {
    mockPrisma.aiUsageLog.count.mockResolvedValue(0);
    mockPrisma.aiUsageLog.create.mockResolvedValue({});

    const res = await service.ask('u1', {
      mode: 'explain',
      message: 'How do governor limits reset in Batch Apex execute chunks?',
    });

    expect(res.provider).toBe('grounded-local');
    expect(res.sources.length).toBeGreaterThan(0);
    expect(res.codeWasExecuted).toBe(false);
    expect(res.executionNotice).toMatch(/no code was executed/i);
    expect(res.usage.dailyQuotaRemaining).toBe(1);

    const logData = mockPrisma.aiUsageLog.create.mock.calls[0][0].data;
    expect(logData.promptChars).toBeGreaterThan(0);
    expect(logData.message).toBeUndefined();
    expect(logData.codeSnippet).toBeUndefined();
  });

  it('enforces daily per-user quota with 429 Too Many Requests', async () => {
    mockPrisma.aiUsageLog.count.mockResolvedValue(2);

    await expect(
      service.ask('u1', {
        mode: 'explain',
        message: 'Explain Apex triggers',
      }),
    ).rejects.toThrow(
      new HttpException(
        'Daily AI assistant quota reached (2 requests/day). Try again tomorrow UTC.',
        HttpStatus.TOO_MANY_REQUESTS,
      ),
    );
  });
});

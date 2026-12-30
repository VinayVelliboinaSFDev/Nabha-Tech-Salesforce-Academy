import {
  BadGatewayException,
  GatewayTimeoutException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { getEnv } from '../../config/env';
import { PrismaService } from '../../prisma/prisma.service';
import { QUIZZES } from '../challenges/challenges.data';
import { INTERVIEW_QUESTION_BANK } from '../interviews/question-bank';
import type { AskAssistantDto, AssistantMode } from './ai.dto';
import {
  buildSafeSystemPrompt,
  buildUserPrompt,
  estimateTokens,
  scrubSensitiveData,
  type GroundedSource,
} from './ai.prompt';

export interface AssistantResponse {
  provider: string;
  model: string;
  mode: AssistantMode;
  answer: string;
  sources: GroundedSource[];
  codeWasExecuted: boolean;
  executionNotice: string;
  privacyNote: string;
  usage: {
    estimatedTokens: number;
    estimatedCostUsd: number;
    dailyQuotaLimit: number;
    dailyQuotaRemaining: number;
  };
}

@Injectable()
export class AiAssistantService {
  private readonly logger = new Logger(AiAssistantService.name);

  constructor(private readonly prisma: PrismaService) {}

  getPublicConfig() {
    const env = getEnv();
    const externalReady =
      env.AI_PROVIDER === 'openai-compatible' && Boolean(env.AI_API_KEY?.trim());
    return {
      activeProvider: externalReady ? 'openai-compatible' : 'grounded-local',
      model: externalReady ? env.AI_MODEL : 'academy-grounded-retriever-v1',
      dailyQuota: env.AI_DAILY_QUOTA,
      externalConfigured: externalReady,
      privacyControls: {
        piiScrubbingEnabled: true,
        rawPromptsPersisted: false,
        note: 'Emails, Bearer tokens, Salesforce Org IDs, and API keys are redacted before leaving the server. Only aggregate usage metadata is stored.',
      },
      modes: ['explain', 'code', 'debug', 'interview'],
    };
  }

  /**
   * Retrieves grounded excerpts from approved academy content (no hallucinations).
   */
  findGroundedSources(queryText: string, limit = 3): GroundedSource[] {
    const tokens = queryText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3);

    if (tokens.length === 0) return [];

    const scored: Array<{ score: number; source: GroundedSource }> = [];

    for (const q of INTERVIEW_QUESTION_BANK) {
      const hay = `${q.category} ${q.question} ${q.answer} ${q.tags.join(' ')}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
      }
      if (score > 0) {
        scored.push({
          score,
          source: {
            id: q.id,
            type: 'interview_qa',
            title: `${q.category}: ${q.question}`,
            excerpt: q.answer,
          },
        });
      }
    }

    for (const quiz of QUIZZES) {
      const hay = `${quiz.category} ${quiz.title} ${quiz.summary}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
      }
      if (score > 0) {
        scored.push({
          score,
          source: {
            id: quiz.slug,
            type: 'quiz',
            title: `Quiz: ${quiz.title}`,
            excerpt: quiz.summary,
          },
        });
      }
    }

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.source);
  }

  private async countTodayUsage(userId: string): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    return this.prisma.aiUsageLog.count({
      where: {
        userId,
        createdAt: { gte: startOfDay },
      },
    });
  }

  private buildGroundedLocalAnswer(
    dto: AskAssistantDto,
    sources: GroundedSource[],
    hasExecutionResult: boolean,
  ): string {
    const header = hasExecutionResult
      ? 'Based on your provided execution output and approved academy content:'
      : 'Static guidance only (no code was executed):';

    if (sources.length === 0) {
      return [
        header,
        '',
        `I could not find an exact match in the approved academy question/quiz bank for "${scrubSensitiveData(dto.message).slice(0, 120)}".`,
        'Try asking about Governor Limits, Triggers, Batch Apex, Queueable Finalizers, LWC lifecycle, Flows, CRUD/FLS/Sharing, OAuth 2.0, LDV/Selectivity, or Salesforce DX deployments.',
      ].join('\n');
    }

    const bullets = sources.map(
      (s, i) => `${i + 1}. **${s.title}**\n   ${s.excerpt}`,
    );

    const modeTip =
      dto.mode === 'debug'
        ? '\nDebugging checklist: verify the exact line/exception, check for SOQL/DML inside loops, confirm CRUD/FLS/Sharing context, and test with 200 records.'
        : dto.mode === 'interview'
          ? '\nInterview tip: anchor your answer with a concrete project scenario, mention governor limits/trade-offs, and separate CRUD, FLS, and Record-Level Sharing when discussing security.'
          : dto.mode === 'code'
            ? '\nCode review tip: ensure bulkification (`Set<Id>` + `Map<Id, SObject>`), use `WITH USER_MODE` where appropriate, and keep trigger logic inside handler/service classes.'
            : '\nTry exploring the related interactive simulation in `/diagrams` or testing a safe snippet in `/playground`.';

    return [header, '', ...bullets, modeTip].join('\n');
  }

  private async callExternalProvider(params: {
    systemPrompt: string;
    userPrompt: string;
    baseUrl: string;
    apiKey: string;
    model: string;
    timeoutMs: number;
  }): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), params.timeoutMs);
    try {
      const response = await fetch(
        `${params.baseUrl.replace(/\/$/, '')}/chat/completions`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${params.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: params.model,
            messages: [
              { role: 'system', content: params.systemPrompt },
              { role: 'user', content: params.userPrompt },
            ],
            temperature: 0.2,
            max_tokens: 600,
          }),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        this.logger.warn(`External AI provider failed with status ${response.status}`);
        throw new BadGatewayException('AI provider returned an error.');
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new BadGatewayException('AI provider returned an empty response.');
      }
      return content;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new GatewayTimeoutException(
          `AI provider timed out after ${params.timeoutMs}ms.`,
        );
      }
      if (error instanceof BadGatewayException || error instanceof GatewayTimeoutException) {
        throw error;
      }
      throw new BadGatewayException('Unable to reach configured AI provider.');
    } finally {
      clearTimeout(timer);
    }
  }

  async ask(userId: string, dto: AskAssistantDto): Promise<AssistantResponse> {
    const env = getEnv();
    const usedToday = await this.countTodayUsage(userId);
    if (usedToday >= env.AI_DAILY_QUOTA) {
      throw new HttpException(
        `Daily AI assistant quota reached (${env.AI_DAILY_QUOTA} requests/day). Try again tomorrow UTC.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const startedAt = Date.now();
    const sources = this.findGroundedSources(
      `${dto.message} ${dto.lessonSlug ?? ''} ${dto.codeSnippet ?? ''}`,
    );
    const hasExecutionResult = Boolean(dto.executionResult?.trim());
    const systemPrompt = buildSafeSystemPrompt(dto.mode, hasExecutionResult);
    const userPrompt = buildUserPrompt({
      message: dto.message,
      lessonSlug: dto.lessonSlug,
      codeSnippet: dto.codeSnippet,
      executionResult: dto.executionResult,
      sources,
    });

    const useExternal =
      env.AI_PROVIDER === 'openai-compatible' && Boolean(env.AI_API_KEY?.trim());
    const activeProvider = useExternal ? 'openai-compatible' : 'grounded-local';
    const activeModel = useExternal ? env.AI_MODEL : 'academy-grounded-retriever-v1';

    let answer: string;
    let status = 'SUCCESS';
    try {
      answer = useExternal
        ? await this.callExternalProvider({
            systemPrompt,
            userPrompt,
            baseUrl: env.AI_BASE_URL,
            apiKey: env.AI_API_KEY!.trim(),
            model: env.AI_MODEL,
            timeoutMs: env.AI_HTTP_TIMEOUT_MS,
          })
        : this.buildGroundedLocalAnswer(dto, sources, hasExecutionResult);
    } catch (error) {
      status = 'ERROR';
      await this.prisma.aiUsageLog.create({
        data: {
          userId,
          provider: activeProvider,
          mode: dto.mode,
          lessonSlug: dto.lessonSlug ?? null,
          promptChars: userPrompt.length,
          responseChars: 0,
          estimatedTokens: estimateTokens(systemPrompt + userPrompt),
          estimatedCostUsd: 0,
          groundedSources: sources.length,
          durationMs: Date.now() - startedAt,
          status,
        },
      });
      throw error;
    }

    const estimatedTokens =
      estimateTokens(systemPrompt + userPrompt) + estimateTokens(answer);
    // Conservative estimate for observability ($0.0005 / 1k tokens for external; $0 for local).
    const estimatedCostUsd = useExternal
      ? Number(((estimatedTokens / 1000) * 0.0005).toFixed(6))
      : 0;

    await this.prisma.aiUsageLog.create({
      data: {
        userId,
        provider: activeProvider,
        mode: dto.mode,
        lessonSlug: dto.lessonSlug ?? null,
        promptChars: userPrompt.length,
        responseChars: answer.length,
        estimatedTokens,
        estimatedCostUsd,
        groundedSources: sources.length,
        durationMs: Date.now() - startedAt,
        status,
      },
    });

    return {
      provider: activeProvider,
      model: activeModel,
      mode: dto.mode,
      answer,
      sources,
      codeWasExecuted: hasExecutionResult,
      executionNotice: hasExecutionResult
        ? 'Referenced the execution result you provided (never executed by the AI assistant itself).'
        : 'No code was executed — this response is grounded static explanation only.',
      privacyNote:
        'PII/secrets scrubbed; raw prompts and code snippets are not persisted.',
      usage: {
        estimatedTokens,
        estimatedCostUsd,
        dailyQuotaLimit: env.AI_DAILY_QUOTA,
        dailyQuotaRemaining: Math.max(0, env.AI_DAILY_QUOTA - usedToday - 1),
      },
    };
  }

  async getMyUsage(userId: string) {
    const env = getEnv();
    const usedToday = await this.countTodayUsage(userId);
    const logs = await this.prisma.aiUsageLog.findMany({
      where: { userId },
      select: { estimatedTokens: true, estimatedCostUsd: true },
    });

    const totalTokens = logs.reduce((acc, l) => acc + l.estimatedTokens, 0);
    const totalCostUsd = Number(
      logs.reduce((acc, l) => acc + l.estimatedCostUsd, 0).toFixed(6),
    );

    return {
      dailyQuotaLimit: env.AI_DAILY_QUOTA,
      usedToday,
      dailyQuotaRemaining: Math.max(0, env.AI_DAILY_QUOTA - usedToday),
      totalRequests: logs.length,
      totalEstimatedTokens: totalTokens,
      totalEstimatedCostUsd: totalCostUsd,
    };
  }
}

import { apiRequest } from './auth';

export type AssistantMode = 'explain' | 'code' | 'debug' | 'interview';

export interface AiConfig {
  activeProvider: string;
  model: string;
  dailyQuota: number;
  externalConfigured: boolean;
  privacyControls: {
    piiScrubbingEnabled: boolean;
    rawPromptsPersisted: boolean;
    note: string;
  };
  modes: AssistantMode[];
}

export interface GroundedSource {
  id: string;
  type: 'interview_qa' | 'quiz' | 'lesson';
  title: string;
  excerpt: string;
}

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

export interface AiUsageSummary {
  dailyQuotaLimit: number;
  usedToday: number;
  dailyQuotaRemaining: number;
  totalRequests: number;
  totalEstimatedTokens: number;
  totalEstimatedCostUsd: number;
}

export const aiApi = {
  getConfig() {
    return apiRequest<AiConfig>('/ai/config');
  },
  getUsage(accessToken: string) {
    return apiRequest<AiUsageSummary>('/ai/usage/me', { accessToken });
  },
  ask(
    accessToken: string,
    payload: {
      mode: AssistantMode;
      message: string;
      lessonSlug?: string;
      codeSnippet?: string;
      executionResult?: string;
    },
  ) {
    return apiRequest<AssistantResponse>('/ai/ask', {
      method: 'POST',
      accessToken,
      body: JSON.stringify(payload),
    });
  },
};

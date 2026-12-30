import { apiRequest } from './auth';

export type InterviewDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface InterviewQuestionItem {
  id: string;
  category: string;
  difficulty: InterviewDifficulty;
  question: string;
  answer: string;
  projectContext: string;
  rubricPoints: string[];
  tags: string[];
  bookmarked: boolean;
}

export interface InterviewMeta {
  totalQuestions: number;
  targetQuestions: number;
  categories: string[];
  countsByCategory: Record<string, number>;
  scoringRubric: {
    scaleMin: number;
    scaleMax: number;
    labels: Record<string, string>;
    note: string;
  };
}

export interface MockInterviewSession {
  id: string;
  title: string;
  category: string | null;
  difficulty: InterviewDifficulty | null;
  status: 'IN_PROGRESS' | 'COMPLETED';
  questionIds: string[];
  totalScore: number | null;
  maxScore: number;
  scorePercent: number | null;
  startedAt: string;
  completedAt: string | null;
  questions?: Omit<InterviewQuestionItem, 'bookmarked'>[];
}

export const interviewsApi = {
  getMeta() {
    return apiRequest<InterviewMeta>('/interviews/meta');
  },
  listQuestions(
    params: {
      category?: string;
      difficulty?: string;
      search?: string;
      bookmarkedOnly?: boolean;
      page?: number;
      limit?: number;
    },
    accessToken?: string | null,
  ) {
    const search = new URLSearchParams();
    if (params.category) search.set('category', params.category);
    if (params.difficulty) search.set('difficulty', params.difficulty);
    if (params.search?.trim()) search.set('search', params.search.trim());
    if (params.bookmarkedOnly) search.set('bookmarkedOnly', 'true');
    search.set('page', String(params.page ?? 1));
    search.set('limit', String(params.limit ?? 20));

    return apiRequest<{
      items: InterviewQuestionItem[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
      meta: { authoredCount: number; targetCount: number };
    }>(`/interviews/questions?${search.toString()}`, { accessToken });
  },
  addBookmark(accessToken: string, questionId: string) {
    return apiRequest<{ questionId: string; bookmarked: boolean }>(
      `/interviews/questions/${encodeURIComponent(questionId)}/bookmark`,
      { method: 'POST', accessToken },
    );
  },
  removeBookmark(accessToken: string, questionId: string) {
    return apiRequest<{ questionId: string; bookmarked: boolean }>(
      `/interviews/questions/${encodeURIComponent(questionId)}/bookmark`,
      { method: 'DELETE', accessToken },
    );
  },
  listSessions(accessToken: string) {
    return apiRequest<MockInterviewSession[]>('/interviews/sessions', {
      accessToken,
    });
  },
  createSession(
    accessToken: string,
    payload: { category?: string; difficulty?: string; questionCount?: number },
  ) {
    return apiRequest<MockInterviewSession>('/interviews/sessions', {
      method: 'POST',
      accessToken,
      body: JSON.stringify(payload),
    });
  },
  submitSession(
    accessToken: string,
    sessionId: string,
    answers: Array<{ questionId: string; selfScore: number; notes?: string }>,
  ) {
    return apiRequest<MockInterviewSession>(
      `/interviews/sessions/${encodeURIComponent(sessionId)}/submit`,
      {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ answers }),
      },
    );
  },
};

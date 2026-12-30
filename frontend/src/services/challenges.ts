import { apiRequest } from './auth';

export interface QuizSummary {
  slug: string;
  title: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  passPercent: number;
  summary: string;
  questionCount: number;
}

export interface QuizForAttempt {
  slug: string;
  title: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  passPercent: number;
  summary: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
  }>;
}

export interface QuizSubmissionResult {
  attemptId: string;
  quizSlug: string;
  score: number;
  maxScore: number;
  scorePercent: number;
  passed: boolean;
  passPercent: number;
  breakdown: Array<{
    questionId: string;
    selectedIndex: number;
    correct: boolean;
    correctIndex: number;
    explanation: string;
  }>;
  unlockedAchievements: string[];
}

export interface CodingChallengeSummary {
  slug: string;
  title: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  summary: string;
  tags: string[];
  publicTestCount: number;
  hiddenTestCount: number;
}

export interface CodingChallengeDetail {
  slug: string;
  title: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  summary: string;
  prompt: string;
  starterCode: string;
  tags: string[];
  publicTests: Array<{
    id: string;
    label: string;
    expectedDescription: string;
  }>;
  hiddenTestCount: number;
}

export interface CodingSubmissionResult {
  attemptId: string;
  challengeSlug: string;
  passedCount: number;
  totalCount: number;
  passedAll: boolean;
  results: Array<{
    id: string;
    label: string;
    isHidden: boolean;
    passed: boolean;
    message: string;
  }>;
  unlockedAchievements: string[];
  evaluationMode: string;
}

export interface LearningAnalytics {
  derivedFromRealActivity: true;
  summary: {
    completedLessons: number;
    inProgressLessons: number;
    bookmarksTotal: number;
    quizAttemptsCount: number;
    uniqueQuizzesPassed: number;
    totalQuizzes: number;
    avgQuizScorePercent: number | null;
    codingAttemptsCount: number;
    uniqueChallengesSolved: number;
    totalChallenges: number;
    completedMockInterviews: number;
    avgMockScorePercent: number | null;
  };
  recentQuizAttempts: Array<{
    id: string;
    quizSlug: string;
    score: number;
    maxScore: number;
    scorePercent: number;
    passed: boolean;
    submittedAt: string;
  }>;
  recentCodingAttempts: Array<{
    id: string;
    challengeSlug: string;
    passedCount: number;
    totalCount: number;
    passedAll: boolean;
    submittedAt: string;
  }>;
  achievements: Array<{
    code: string;
    title: string;
    description: string;
    unlockedAt: string;
  }>;
}

export const challengesApi = {
  listQuizzes() {
    return apiRequest<QuizSummary[]>('/challenges/quizzes');
  },
  getQuiz(slug: string) {
    return apiRequest<QuizForAttempt>(`/challenges/quizzes/${encodeURIComponent(slug)}`);
  },
  submitQuiz(
    accessToken: string,
    slug: string,
    answers: Array<{ questionId: string; selectedIndex: number }>,
  ) {
    return apiRequest<QuizSubmissionResult>(
      `/challenges/quizzes/${encodeURIComponent(slug)}/submit`,
      {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ answers }),
      },
    );
  },
  listCodingChallenges() {
    return apiRequest<CodingChallengeSummary[]>('/challenges/coding');
  },
  getCodingChallenge(slug: string) {
    return apiRequest<CodingChallengeDetail>(
      `/challenges/coding/${encodeURIComponent(slug)}`,
    );
  },
  submitCodingChallenge(accessToken: string, slug: string, sourceCode: string) {
    return apiRequest<CodingSubmissionResult>(
      `/challenges/coding/${encodeURIComponent(slug)}/submit`,
      {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ sourceCode }),
      },
    );
  },
  getMyAnalytics(accessToken: string) {
    return apiRequest<LearningAnalytics>('/challenges/analytics/me', {
      accessToken,
    });
  },
};

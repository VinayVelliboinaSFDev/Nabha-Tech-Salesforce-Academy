import type { PrismaService } from '../../prisma/prisma.service';
import { CODING_CHALLENGES } from './challenges.data';
import { evaluateCodingSubmission } from './challenges.evaluator';
import { ChallengesService } from './challenges.service';

describe('ChallengesService (grading, leakage prevention & analytics)', () => {
  const mockPrisma = {
    quizAttempt: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    codingAttempt: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    userAchievement: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
    lessonProgress: {
      count: jest.fn(),
    },
    bookmark: {
      count: jest.fn(),
    },
    interviewBookmark: {
      count: jest.fn(),
    },
    mockInterviewSession: {
      findMany: jest.fn(),
    },
  };

  let service: ChallengesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ChallengesService(mockPrisma as unknown as PrismaService);
  });

  it('NEVER leaks correctIndex or explanation before quiz submission', () => {
    const quiz = service.getQuizForAttempt('apex-governor-limits');
    const serialized = JSON.stringify(quiz);
    expect(serialized).not.toContain('correctIndex');
    expect(serialized).not.toContain('explanation');
    expect(quiz.questions.length).toBeGreaterThan(0);
  });

  it('NEVER leaks hidden test patterns or expected outputs before or after coding submission', () => {
    const challenge = service.getCodingChallenge('bulk-safe-account-contact-sync');
    const serialized = JSON.stringify(challenge);
    expect(serialized).not.toContain('pattern');
    expect(serialized).not.toContain('WITH\\\\s+USER_MODE');
    expect(challenge.hiddenTestCount).toBe(3);

    const def = CODING_CHALLENGES[0];
    const evalResult = evaluateCodingSubmission(
      'public class Bad { void run() {} }',
      def.tests,
    );
    expect(evalResult.passedAll).toBe(false);
    const hiddenFailures = evalResult.results.filter((r) => r.isHidden);
    expect(hiddenFailures.every((r) => !r.message.includes('Map<Id'))).toBe(true);
    expect(hiddenFailures.every((r) => !r.message.includes('mustMatch'))).toBe(true);
  });

  it('strips comments so commented-out keywords cannot bypass coding evaluator', () => {
    const def = CODING_CHALLENGES[0];
    const spoofed = `
      public with sharing class Spoof {
        // Set<Id> ids = new Set<Id>();
        /* Map<Id, Account> m = new Map<Id, Account>(); WITH USER_MODE */
      }
    `;
    const evalResult = evaluateCodingSubmission(spoofed, def.tests);
    expect(evalResult.passedAll).toBe(false);
    expect(evalResult.passedCount).toBe(2); // only with sharing + no SOQL in loop
  });

  it('grades valid bulk-safe Apex solution and unlocks achievements', async () => {
    mockPrisma.codingAttempt.create.mockImplementation(async ({ data }) => ({
      id: 'ca-1',
      ...data,
    }));
    mockPrisma.userAchievement.upsert.mockResolvedValue({});

    const goodCode = `
      public with sharing class ContactSyncService {
        public static void syncContacts(List<Contact> contacts) {
          Set<Id> accountIds = new Set<Id>();
          for (Contact c : contacts) {
            if (c.AccountId != null) accountIds.add(c.AccountId);
          }
          Map<Id, Account> accMap = new Map<Id, Account>(
            [SELECT Id, Name FROM Account WHERE Id IN :accountIds WITH USER_MODE]
          );
        }
      }
    `;

    const res = await service.submitCodingChallenge(
      'user-1',
      'bulk-safe-account-contact-sync',
      { sourceCode: goodCode },
    );
    expect(res.passedAll).toBe(true);
    expect(res.unlockedAchievements).toEqual(['first_challenge', 'bulk_master']);
  });

  it('grades quiz submissions server-side and unlocks quiz_ace at 100%', async () => {
    mockPrisma.quizAttempt.create.mockImplementation(async ({ data }) => ({
      id: 'qa-1',
      ...data,
    }));
    mockPrisma.userAchievement.upsert.mockResolvedValue({});

    const res = await service.submitQuiz('user-1', 'apex-governor-limits', {
      answers: [
        { questionId: 'q1', selectedIndex: 1 },
        { questionId: 'q2', selectedIndex: 1 },
        { questionId: 'q3', selectedIndex: 1 },
        { questionId: 'q4', selectedIndex: 1 },
      ],
    });
    expect(res.score).toBe(4);
    expect(res.scorePercent).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.unlockedAchievements).toEqual(['first_quiz', 'quiz_ace']);
  });

  it('derives analytics strictly from actual recorded database records', async () => {
    mockPrisma.lessonProgress.count
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(1);
    mockPrisma.bookmark.count.mockResolvedValue(2);
    mockPrisma.interviewBookmark.count.mockResolvedValue(4);
    mockPrisma.mockInterviewSession.findMany.mockResolvedValue([
      { scorePercent: 80, completedAt: new Date() },
    ]);
    mockPrisma.quizAttempt.findMany.mockResolvedValue([
      {
        id: 'qa-1',
        quizSlug: 'apex-governor-limits',
        score: 4,
        maxScore: 4,
        scorePercent: 100,
        passed: true,
        submittedAt: new Date(),
      },
    ]);
    mockPrisma.codingAttempt.findMany.mockResolvedValue([
      {
        id: 'ca-1',
        challengeSlug: 'bulk-safe-account-contact-sync',
        passedCount: 5,
        totalCount: 5,
        passedAll: true,
        submittedAt: new Date(),
      },
    ]);
    mockPrisma.userAchievement.findMany.mockResolvedValue([
      { code: 'quiz_ace', title: 'Quiz Ace', unlockedAt: new Date() },
    ]);

    const analytics = await service.getMyAnalytics('user-1');
    expect(analytics.derivedFromRealActivity).toBe(true);
    expect(analytics.summary.completedLessons).toBe(3);
    expect(analytics.summary.bookmarksTotal).toBe(6);
    expect(analytics.summary.avgQuizScorePercent).toBe(100);
    expect(analytics.summary.uniqueChallengesSolved).toBe(1);
    expect(analytics.summary.avgMockScorePercent).toBe(80);
  });
});

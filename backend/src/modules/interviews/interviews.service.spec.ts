import { BadRequestException } from '@nestjs/common';
import { InterviewSessionStatus } from '@prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import {
  calculateMockScore,
  InterviewsService,
  MAX_SCORE_PER_QUESTION,
} from './interviews.service';
import {
  INTERVIEW_CATEGORIES,
  INTERVIEW_QUESTION_BANK,
} from './question-bank';

describe('InterviewsService', () => {
  const mockPrisma = {
    interviewBookmark: {
      findMany: jest.fn(),
      upsert: jest.fn(),
      deleteMany: jest.fn(),
    },
    mockInterviewSession: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };

  let service: InterviewsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new InterviewsService(mockPrisma as unknown as PrismaService);
  });

  it('covers all 10 required Salesforce categories with unique IDs and non-duplicate questions', () => {
    const ids = new Set(INTERVIEW_QUESTION_BANK.map((q) => q.id));
    const prompts = new Set(
      INTERVIEW_QUESTION_BANK.map((q) => q.question.toLowerCase()),
    );
    expect(ids.size).toBe(INTERVIEW_QUESTION_BANK.length);
    expect(prompts.size).toBe(INTERVIEW_QUESTION_BANK.length);

    expect(INTERVIEW_QUESTION_BANK.length).toBeGreaterThanOrEqual(300);

    for (const category of INTERVIEW_CATEGORIES) {
      const count = INTERVIEW_QUESTION_BANK.filter(
        (q) => q.category === category,
      ).length;
      expect(count).toBeGreaterThanOrEqual(30);
    }
  });

  it('filters questions by category, difficulty, and search text', async () => {
    const res = await service.listQuestions({
      category: 'Async Apex',
      difficulty: 'INTERMEDIATE',
      search: 'Batch',
    });
    expect(res.items.length).toBeGreaterThanOrEqual(1);
    expect(
      res.items.every(
        (q) => q.category === 'Async Apex' && q.difficulty === 'INTERMEDIATE',
      ),
    ).toBe(true);
  });

  it('computes transparent mock interview scores server-side', () => {
    const score = calculateMockScore(
      ['apex-001', 'apex-002', 'trg-001'],
      [
        { questionId: 'apex-001', selfScore: 3 },
        { questionId: 'apex-002', selfScore: 2 },
        { questionId: 'trg-001', selfScore: 1 },
      ],
    );
    expect(score).toEqual({
      totalScore: 6,
      maxScore: 3 * MAX_SCORE_PER_QUESTION,
      scorePercent: 67,
    });
  });

  it('rejects mock interview answers referencing questions outside the session', () => {
    expect(() =>
      calculateMockScore(
        ['apex-001', 'apex-002'],
        [{ questionId: 'sec-005', selfScore: 3 }],
      ),
    ).toThrow(BadRequestException);
  });

  it('creates and submits a mock interview session with persisted scoring', async () => {
    mockPrisma.mockInterviewSession.create.mockImplementation(
      async ({ data }) => ({
        id: 'sess-1',
        ...data,
        startedAt: new Date(),
        completedAt: null,
      }),
    );

    const created = await service.createSession('u1', {
      category: 'Security',
      questionCount: 3,
    });
    expect(created.questionIds).toHaveLength(3);
    expect(created.maxScore).toBe(9);

    mockPrisma.mockInterviewSession.findFirst.mockResolvedValue(created);
    mockPrisma.mockInterviewSession.update.mockImplementation(
      async ({ data }) => ({
        ...created,
        ...data,
      }),
    );

    const submitted = await service.submitSession('u1', 'sess-1', {
      answers: created.questionIds.map((id) => ({
        questionId: id,
        selfScore: 3,
        notes: 'Covered CRUD, FLS, and sharing clearly.',
      })),
    });

    expect(submitted.status).toBe(InterviewSessionStatus.COMPLETED);
    expect(submitted.totalScore).toBe(9);
    expect(submitted.scorePercent).toBe(100);
  });
});

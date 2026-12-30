import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DifficultyLevel, InterviewSessionStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateMockSessionDto,
  ListQuestionsQueryDto,
  SubmitMockSessionDto,
} from './interviews.dto';
import {
  INTERVIEW_CATEGORIES,
  INTERVIEW_QUESTION_BANK,
  INTERVIEW_TARGET_COUNT,
  type InterviewQuestion,
} from './question-bank';

export interface QuestionListItem extends InterviewQuestion {
  bookmarked: boolean;
}

export const MAX_SCORE_PER_QUESTION = 3;

export function calculateMockScore(
  questionIds: string[],
  answers: Array<{ questionId: string; selfScore: number }>,
): { totalScore: number; maxScore: number; scorePercent: number } {
  const allowed = new Set(questionIds);
  const scoreMap = new Map<string, number>();

  for (const ans of answers) {
    if (!allowed.has(ans.questionId)) {
      throw new BadRequestException(
        `Question ${ans.questionId} does not belong to this mock interview session.`,
      );
    }
    const clamped = Math.max(0, Math.min(MAX_SCORE_PER_QUESTION, Math.round(ans.selfScore)));
    scoreMap.set(ans.questionId, clamped);
  }

  const maxScore = questionIds.length * MAX_SCORE_PER_QUESTION;
  let totalScore = 0;
  for (const id of questionIds) {
    totalScore += scoreMap.get(id) ?? 0;
  }
  const scorePercent = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return { totalScore, maxScore, scorePercent };
}

@Injectable()
export class InterviewsService {
  private readonly questionMap = new Map<string, InterviewQuestion>(
    INTERVIEW_QUESTION_BANK.map((q) => [q.id, q]),
  );

  constructor(private readonly prisma: PrismaService) {}

  getMeta() {
    const countsByCategory: Record<string, number> = {};
    for (const cat of INTERVIEW_CATEGORIES) {
      countsByCategory[cat] = INTERVIEW_QUESTION_BANK.filter(
        (q) => q.category === cat,
      ).length;
    }
    return {
      totalQuestions: INTERVIEW_QUESTION_BANK.length,
      targetQuestions: INTERVIEW_TARGET_COUNT,
      categories: INTERVIEW_CATEGORIES,
      countsByCategory,
      scoringRubric: {
        scaleMin: 0,
        scaleMax: MAX_SCORE_PER_QUESTION,
        labels: {
          0: 'Missed core concept',
          1: 'Partial answer',
          2: 'Solid answer, minor gaps',
          3: 'Strong interview-ready answer',
        },
        note: 'Transparent self-assessment rubric scored server-side.',
      },
    };
  }

  async listQuestions(query: ListQuestionsQueryDto, userId?: string) {
    const bookmarkedIds = new Set<string>();
    if (userId) {
      const bookmarks = await this.prisma.interviewBookmark.findMany({
        where: { userId },
        select: { questionId: true },
      });
      for (const b of bookmarks) {
        bookmarkedIds.add(b.questionId);
      }
    }

    const search = query.search?.trim().toLowerCase() ?? '';
    let filtered = INTERVIEW_QUESTION_BANK.filter((q) => {
      if (query.category && q.category !== query.category) return false;
      if (query.difficulty && q.difficulty !== query.difficulty) return false;
      if (query.bookmarkedOnly && !bookmarkedIds.has(q.id)) return false;
      if (search.length > 0) {
        const haystack =
          `${q.question} ${q.answer} ${q.category} ${q.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 20));
    const total = filtered.length;
    const start = (page - 1) * limit;
    filtered = filtered.slice(start, start + limit);

    const items: QuestionListItem[] = filtered.map((q) => ({
      ...q,
      bookmarked: bookmarkedIds.has(q.id),
    }));

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      meta: {
        authoredCount: INTERVIEW_QUESTION_BANK.length,
        targetCount: INTERVIEW_TARGET_COUNT,
      },
    };
  }

  getQuestionById(id: string): InterviewQuestion {
    const found = this.questionMap.get(id);
    if (!found) {
      throw new NotFoundException(`Interview question '${id}' not found.`);
    }
    return found;
  }

  async addBookmark(userId: string, questionId: string) {
    this.getQuestionById(questionId);
    await this.prisma.interviewBookmark.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId },
      update: {},
    });
    return { questionId, bookmarked: true };
  }

  async removeBookmark(userId: string, questionId: string) {
    await this.prisma.interviewBookmark.deleteMany({
      where: { userId, questionId },
    });
    return { questionId, bookmarked: false };
  }

  async createSession(userId: string, dto: CreateMockSessionDto) {
    const pool = INTERVIEW_QUESTION_BANK.filter((q) => {
      if (dto.category && q.category !== dto.category) return false;
      if (dto.difficulty && q.difficulty !== dto.difficulty) return false;
      return true;
    });

    if (pool.length === 0) {
      throw new BadRequestException(
        'No interview questions match the selected category and difficulty.',
      );
    }

    const desiredCount = Math.min(pool.length, Math.max(3, dto.questionCount ?? 5));
    // Deterministic-friendly selection shuffled via Fisher-Yates
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const selected = shuffled.slice(0, desiredCount);
    const questionIds = selected.map((q) => q.id);
    const maxScore = questionIds.length * MAX_SCORE_PER_QUESTION;
    const title = [
      dto.category ?? 'All Categories',
      dto.difficulty ?? 'Mixed Difficulty',
      `(${questionIds.length} Qs)`,
    ].join(' · ');

    const session = await this.prisma.mockInterviewSession.create({
      data: {
        userId,
        title,
        category: dto.category ?? null,
        difficulty: (dto.difficulty as DifficultyLevel | undefined) ?? null,
        questionIds,
        maxScore,
        status: InterviewSessionStatus.IN_PROGRESS,
        responses: {},
      },
    });

    return {
      ...session,
      questions: selected,
    };
  }

  async listSessions(userId: string) {
    return this.prisma.mockInterviewSession.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        title: true,
        category: true,
        difficulty: true,
        status: true,
        questionIds: true,
        totalScore: true,
        maxScore: true,
        scorePercent: true,
        startedAt: true,
        completedAt: true,
      },
    });
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.mockInterviewSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) {
      throw new NotFoundException('Mock interview session not found.');
    }

    const questions = session.questionIds
      .map((id) => this.questionMap.get(id))
      .filter((q): q is InterviewQuestion => Boolean(q));

    return {
      ...session,
      questions,
    };
  }

  async submitSession(
    userId: string,
    sessionId: string,
    dto: SubmitMockSessionDto,
  ) {
    const session = await this.prisma.mockInterviewSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) {
      throw new NotFoundException('Mock interview session not found.');
    }

    const { totalScore, maxScore, scorePercent } = calculateMockScore(
      session.questionIds,
      dto.answers,
    );

    const responseMap: Record<string, { selfScore: number; notes: string }> = {};
    for (const ans of dto.answers) {
      responseMap[ans.questionId] = {
        selfScore: Math.max(0, Math.min(MAX_SCORE_PER_QUESTION, Math.round(ans.selfScore))),
        notes: (ans.notes ?? '').trim(),
      };
    }

    const updated = await this.prisma.mockInterviewSession.update({
      where: { id: session.id },
      data: {
        responses: responseMap as Prisma.InputJsonValue,
        totalScore,
        maxScore,
        scorePercent,
        status: InterviewSessionStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    const questions = updated.questionIds
      .map((id) => this.questionMap.get(id))
      .filter((q): q is InterviewQuestion => Boolean(q));

    return {
      ...updated,
      questions,
    };
  }
}
